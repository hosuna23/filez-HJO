import db from "#db/client";

export async function getAllFilesWithFolderName() {
  const { rows } = await db.query(
    `
    SELECT
      fi.id,
      fi.name,
      fi.size,
      fi.folder_id,
      fo.name AS folder_name
    FROM files fi
    JOIN folders fo ON fo.id = fi.folder_id
    ORDER BY fi.id
    `
  );
  return rows;
}

export async function createFile({ folderId, name, size }) {
  const {
    rows: [row],
  } = await db.query(
    `
    INSERT INTO files (name, size, folder_id)
    VALUES ($1, $2, $3)
    RETURNING id, name, size, folder_id
    `,
    [name, size, folderId]
  );
  return row;
}
