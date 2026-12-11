import { pool } from "../db";

export async function getEquipment() {
  const equipment = await pool.query(`
    // Want to return the location of the lab and name of the experiment using the equipment
      SELECT
        e.Equipment_Id AS "Equipment_Id",
        e.Name AS "Name",
        e.Status AS "Status",
        e.Type AS "Type",
        e.Lab_No AS "Lab_No",
        l.location AS "Lab_Location",
        exp.Name AS "Experiment_Name"
      FROM EQUIPMENT e
        LEFT JOIN LAB l on e.Lab_No = l.Lab_No
        LEFT JOIN REQUIRES r on e.Equipment_Id = r.Equipment_Id
        LEFT JOIN EXPERIMENT exp ON r.Experiment_No = exp.Experiment_No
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
    [newEquipment.Equipment_Id, newEquipment.Name, newEquipment.Status, newEquipment.Type, newEquipment.Lab_No],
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
     SET Equipment_Id = $1, Name = $2, Status = $3, Type = $4, Lab_No = $5
     RETURNING
       Equipment_Id AS "Equipment_Id",
       Name AS "Name",
       Status AS "Status",
       Type AS "Type",
       Lab_No AS "Lab_No",
     WHERE Equipment_Id = $1`,
    [targetEquipment.Equipment_Id, targetEquipment.Name, targetEquipment.Status, targetEquipment.Type, targetEquipment.Lab_No],
  );

  return updateLabs.rows[0];
}

export async function deleteEquipment(equipment: {
  Equipment_Id: number;
}) {
  const deleteEquipment = await pool.query(
    `DELETE FROM EQUIPMENT
     WHERE Equipment_Id = $1
     RETURNING
       Equipment_Id AS "Equipment_Id"`,
    [equipment.Equipment_Id],
  );

  return deleteEquipment.rows[0];
}
