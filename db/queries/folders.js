import db from "#db/client";

export async function getAllFolders() {
  const { rows } = await db.query(`SELECT id, name FROM folders ORDER BY id`);
  return rows;
}

export async function folderExistsById(id) {
  const { rows } = await db.query(`SELECT 1 FROM folders WHERE id = $1`, [id]);
  return rows.length > 0;
}

export async function getFolderByIdWithFiles(id) {
  const {
    rows: [row],
  } = await db.query(
    `
    SELECT
      f.id,
      f.name,
      COALESCE(
        json_agg(
          json_build_object(
            'id', fi.id,
            'name', fi.name,
            'size', fi.size,
            'folder_id', fi.folder_id
          )
          ORDER BY fi.id
        ) FILTER (WHERE fi.id IS NOT NULL),
        '[]'::json
      ) AS files
    FROM folders f
    LEFT JOIN files fi ON fi.folder_id = f.id
    WHERE f.id = $1
    GROUP BY f.id
    `,
    [id]
  );
  return row; 
}
