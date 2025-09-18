import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {

  await db.query("BEGIN");
  await db.query("TRUNCATE files, folders RESTART IDENTITY CASCADE");

  const folders = ["Projects", "Photos", "Music"];

  const folderRows = [];
  for (const name of folders) {
    const {
      rows: [folder],
    } = await db.query(
      `INSERT INTO folders (name) VALUES ($1) RETURNING *`,
      [name]
    );
    folderRows.push(folder);
  }

  const filesByFolder = {
    Projects: [
      { name: "proposal.pdf", size: 1200 },
      { name: "plan.docx",    size: 340 },
      { name: "scope.txt",    size: 12 },
      { name: "roadmap.csv",  size: 44 },
      { name: "mockup.fig",   size: 987 },
    ],
    Photos: [
      { name: "beach.jpg",    size: 2048 },
      { name: "mountain.png", size: 1700 },
      { name: "city.webp",    size: 1500 },
      { name: "dog.jpg",      size: 512 },
      { name: "cat.jpg",      size: 480 },
    ],
    Music: [
      { name: "intro.mp3",    size: 3200 },
      { name: "theme.mp3",    size: 4100 },
      { name: "outro.mp3",    size: 2900 },
      { name: "jam.wav",      size: 8500 },
      { name: "loop.aiff",    size: 9000 },
    ],
  };

  for (const folder of folderRows) {
    const list = filesByFolder[folder.name] ?? [];
    for (const file of list) {
      await db.query(
        `INSERT INTO files (name, size, folder_id) VALUES ($1, $2, $3)`,
        [file.name, file.size, folder.id]
      );
    }
  }

  await db.query("COMMIT");
}
