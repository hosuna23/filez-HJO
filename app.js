// app.js
import express from "express";
import { getAllFilesWithFolderName, createFile } from "#db/queries/files";
import { getAllFolders, folderExistsById, getFolderByIdWithFiles } from "#db/queries/folders";

const app = express();
export default app;

app.use(express.json());


app.get("/", (_req, res) => {
  res.send({
    name: "Filez API",
    try: ["/files", "/folders", "/folders/:id", "POST /folders/:id/files"],
  });
});

app.get("/health", (_req, res) => res.send({ ok: true }));


/** GET /files */
app.get("/files", async (req, res, next) => {
  try {
    const files = await getAllFilesWithFolderName();
    res.send(files);
  } catch (err) {
    next(err);
  }
});

/** GET /folders */
app.get("/folders", async (req, res, next) => {
  try {
    const folders = await getAllFolders();
    res.send(folders);
  } catch (err) {
    next(err);
  }
});

/** GET /folders/:id */
app.get("/folders/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(404).send("folder not found");

    const folder = await getFolderByIdWithFiles(id);
    if (!folder) return res.status(404).send("folder not found");

    res.send(folder);
  } catch (err) {
    next(err);
  }
});

/** POST /folders/:id/files */
app.post("/folders/:id/files", async (req, res, next) => {
  try {
    const folderId = Number(req.params.id);
    if (!Number.isInteger(folderId) || folderId <= 0) return res.status(404).send("folder not found");

    if (!req.body || typeof req.body !== "object") {
      return res.status(400).send("request body required");
    }

    const { name, size } = req.body ?? {};
    const parsedSize = Number(size);
    if (!name || !Number.isInteger(parsedSize) || parsedSize < 0) {
      return res
        .status(400)
        .send("missing or invalid fields: name (string), size (non-negative integer)");
    }

    const exists = await folderExistsById(folderId);
    if (!exists) return res.status(404).send("folder not found");

    const file = await createFile({ folderId, name, size: parsedSize });
    res.status(201).send(file);
  } catch (err) {
    if (err?.code === "23505") {
      return res.status(400).send("file name must be unique within the folder");
    }
    next(err);
  }
});

// error handler
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).send("internal server error");
});
