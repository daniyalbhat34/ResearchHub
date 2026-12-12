import { pool } from "../db";

export async function getEquipment() {
  const equipment = await pool.query(`
      SELECT
        e.Equipment_Id AS "Equipment_Id",
        e.Name AS "Name",
        e.Status AS "Status",
        e.Type AS "Type",
        e.Lab_No AS "Lab_No",
        L.Name AS "Lab_Name",
        l.location AS "Lab_Location"
      FROM EQUIPMENT e
        LEFT JOIN LAB l on e.Lab_No = l.Lab_No
        LEFT JOIN REQUIRES r on e.Equipment_Id = r.Equipment_Id
        LEFT JOIN EXPERIMENT exp ON r.Experiment_No = exp.Experiment_No
        GROUP BY E.Equipment_Id, E.Name, E.Status, E.Type, E.Lab_No, L.Name, L.Location
      ORDER BY e.Equipment_Id ASC`);
  return equipment.rows;
}

export async function createEquipment(newEquipment: {
  Equipment_Id: number;
  Name: string;
  Status: string;
  Type: string;
  Lab_No: number;
}) {
  const insertEquipment = await pool.query(
    `INSERT INTO EQUIPMENT (Equipment_Id, Name, Status, Type, Lab_No)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      Equipment_Id AS "Equipment_Id",
      Name         AS "Name",
      Status       AS "Status",
      Type         AS "Type",
      Lab_No       AS "Lab_No"`,
    [
      newEquipment.Equipment_Id,
      newEquipment.Name,
      newEquipment.Status,
      newEquipment.Type,
      newEquipment.Lab_No,
    ],
  );

  return insertEquipment.rows[0];
}

export async function updateEquipment(targetEquipment: {
  Equipment_Id: number;
  Name: string;
  Status: string;
  Type: string;
  Lab_No: number;
}) {
  const updateLabs = await pool.query(
    `UPDATE EQUIPMENT
      SET Name = $2,
      Status = $3,
      Type = $4,
      Lab_No = $5
      WHERE Equipment_Id = $1
    RETURNING
      Equipment_Id AS "Equipment_Id",
      Name AS "Name",
      Status AS "Status",
      Type AS "Type",
      Lab_No AS "Lab_No"`,
    [
      targetEquipment.Equipment_Id,
      targetEquipment.Name,
      targetEquipment.Status,
      targetEquipment.Type,
      targetEquipment.Lab_No,
    ],
  );

  return updateLabs.rows[0];
}

export async function deleteEquipment(equipment: { Equipment_Id: number }) {
  const deleteEquipment = await pool.query(
    `DELETE FROM EQUIPMENT
     WHERE Equipment_Id = $1
     RETURNING
       Equipment_Id AS "Equipment_Id"`,
    [equipment.Equipment_Id],
  );

  return deleteEquipment.rows[0];
}
