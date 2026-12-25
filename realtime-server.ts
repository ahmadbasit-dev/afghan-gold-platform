import "dotenv/config";

import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { Server } from "socket.io";

const internalSecret = process.env.INTERNAL_REALTIME_SECRET;

if (!internalSecret) {
  throw new Error("INTERNAL_REALTIME_SECRET is missing");
}
const expectedSecretBuffer = Buffer.from(internalSecret);
const allowedOrigins = (
  process.env.SOCKET_CORS_ORIGINS ??
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (allowedOrigins.length === 0) {
  throw new Error("SOCKET_CORS_ORIGINS is missing");
}

const GOLD_RATES_ROOM = "gold-rates";
const MAX_BODY_SIZE = 64 * 1024;

const VALID_KARATS = ["KARAT_18", "KARAT_21", "KARAT_22", "KARAT_24"];

function sendJson(
  res: import("node:http").ServerResponse,
  statusCode: number,
  data: Record<string, unknown>
) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });

  res.end(JSON.stringify(data));
}

function isValidPublication(publication: unknown): boolean {
  if (
    !publication ||
    typeof publication !== "object" ||
    Array.isArray(publication)
  ) {
    return false;
  }

  const data = publication as Record<string, unknown>;

  if (
    typeof data.id !== "string" ||
    data.id.length === 0 ||
    data.status !== "PUBLISHED" ||
    !Array.isArray(data.rates) ||
    data.rates.length !== 4
  ) {
    return false;
  }

  const seenKarats = new Set<string>();

  for (const rate of data.rates) {
    if (!rate || typeof rate !== "object" || Array.isArray(rate)) {
      return false;
    }

    const item = rate as Record<string, unknown>;

    const karat = item.karat;
    const price = Number(item.pricePerGram);

    if (
      typeof karat !== "string" ||
      !VALID_KARATS.includes(karat) ||
      seenKarats.has(karat) ||
      !Number.isFinite(price) ||
      price <= 0 ||
      item.currency !== "AFN"
    ) {
      return false;
    }

    seenKarats.add(karat);
  }

  return seenKarats.size === 4;
}

function isAuthorizedSecret(providedSecret: unknown): boolean {
  if (typeof providedSecret !== "string") {
    return false;
  }

  const providedBuffer = Buffer.from(providedSecret);

  if (providedBuffer.length !== expectedSecretBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedSecretBuffer);
}

const httpServer = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");

  if (url.pathname !== "/internal/publish") {
    sendJson(res, 404, {
      success: false,
      message: "Not Found",
    });
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, {
      success: false,
      message: "Method Not Allowed",
    });
    return;
  }

  if (!isAuthorizedSecret(req.headers["x-internal-secret"])) {
    sendJson(res, 401, {
      success: false,
      message: "Unauthorized",
    });
    return;
  }

  const contentType = req.headers["content-type"] ?? "";

  if (!contentType.toLowerCase().startsWith("application/json")) {
    sendJson(res, 415, {
      success: false,
      message: "Content-Type must be application/json",
    });
    return;
  }

  const chunks: Buffer[] = [];
  let totalSize = 0;
  let finished = false;

  req.on("data", (chunk: Buffer) => {
    if (finished) return;

    totalSize += chunk.length;

    if (totalSize > MAX_BODY_SIZE) {
      finished = true;

      sendJson(res, 413, {
        success: false,
        message: "Payload Too Large",
      });

      req.destroy();
      return;
    }

    chunks.push(chunk);
  });

  req.on("end", () => {
    if (finished || res.writableEnded) return;

    finished = true;

    try {
      const body = JSON.parse(Buffer.concat(chunks).toString("utf-8"));

      const publication = body?.publication;

      if (!isValidPublication(publication)) {
        sendJson(res, 400, {
          success: false,
          message: "Invalid publication data",
        });
        return;
      }

      io.to(GOLD_RATES_ROOM).emit("rates:published", {
        publication,
      });

      console.log(`Publication ${publication.id} sent to ${GOLD_RATES_ROOM}`);

      sendJson(res, 200, {
        success: true,
        room: GOLD_RATES_ROOM,
      });
    } catch {
      sendJson(res, 400, {
        success: false,
        message: "Invalid JSON",
      });
    }
  });

  req.on("error", (error) => {
    console.error("Internal request error:", error.message);

    if (!res.writableEnded) {
      sendJson(res, 400, {
        success: false,
        message: "Request error",
      });
    }
  });
});

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.join(GOLD_RATES_ROOM);

  socket.emit("gold-rates:joined", {
    success: true,
    room: GOLD_RATES_ROOM,
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const PORT = Number(
  process.env.PORT ?? process.env.REALTIME_PORT ?? 4001
);

httpServer.listen(PORT, () => {
  console.log(`Realtime server running on port ${PORT}`);
  console.log("Allowed Socket.IO origins:", allowedOrigins);
});
