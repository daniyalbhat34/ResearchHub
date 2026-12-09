import pg from 'pg'
import {pool} from "../db"

export async function getLabs() {
  const labs = await pool.query(`SELECT * 
    FROM LAB 
    ORDER BY Lab_No ASC`);
  return labs.rows;
}

export async function createLab(lab) {
  const insertLabs = await pool.query(`INSERT INTO LAB
    VALUES ($1, $2, $3, $4)
    RETURNING *`, 
  [lab.Lab_No, lab.Name, lab.Department, lab.Location],);
  return insertLabs.rows;
}