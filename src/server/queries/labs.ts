import pg from 'pg'
import {pool} from "../db"

export async function getLabs() {
  const labs = await pool.query(`SELECT *
    FROM LAB 
    ORDER BY ASC`);
  return labs.rows;
}

export async function createLab(lab: { Lab_No?: any; Name?: any; Department?: any; Location?: any; rows?: any; }) {
  const insertLabs = await pool.query(`INSERT INTO LAB
    VALUES ($1, $2, $3, $4)
    RETURNING *`, 
  [lab.Lab_No, lab.Name, lab.Department, lab.Location],);
  return insertLabs.rows;
}