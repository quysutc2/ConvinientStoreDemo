const sql = require('mssql');
const { poolPromise } = require('./db');

async function alterTable() {
    try {
        const pool = await poolPromise;
        await pool.request().query("ALTER TABLE Orders ADD PaymentMethod NVARCHAR(50) DEFAULT N'Tiền mặt'");
        console.log('Done altering table');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
alterTable();
