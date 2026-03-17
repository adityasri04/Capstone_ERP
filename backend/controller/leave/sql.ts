export const leaveQueries = {
  ensureTable: `
    CREATE TABLE IF NOT EXISTS hrms_leaves (
      id CHAR(36) PRIMARY KEY,
      employee_name VARCHAR(255) NOT NULL,
      leave_type ENUM(
        'preapproved_2days',
        'preapproved_1day',
        'same_day_8hrs',
        'same_day_4hrs',
        'same_day_2hrs',
        'next_day'
      ) NOT NULL,
      start_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_date DATE NOT NULL,
      end_time TIME NOT NULL,
      leaves_required INT NOT NULL,
      leaves_taken INT NOT NULL,
      reason TEXT NOT NULL,
      approved_by VARCHAR(255) NOT NULL,
      application_received_by VARCHAR(255) NULL,
      status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `,

  create: `
    INSERT INTO hrms_leaves (
      id, employee_name, leave_type, start_date, start_time,
      end_date, end_time, leaves_required, leaves_taken,
      reason, approved_by, application_received_by, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
  `,

  list: (filters?: { status?: string; employeeName?: string; from?: string; to?: string }) => {
    let base = `SELECT * FROM hrms_leaves WHERE 1=1`;
    const params: any[] = [];
    if (filters?.status) { base += ` AND status = ?`; params.push(filters.status); }
    if (filters?.employeeName) { base += ` AND employee_name LIKE ?`; params.push(`%${filters.employeeName}%`); }
    if (filters?.from) { base += ` AND start_date >= ?`; params.push(filters.from); }
    if (filters?.to) { base += ` AND end_date <= ?`; params.push(filters.to); }
    base += ` ORDER BY created_at DESC`;
    return { sql: base, params };
  },

  getById: `SELECT * FROM hrms_leaves WHERE id = ? LIMIT 1;`,

  update: `
    UPDATE hrms_leaves
    SET employee_name = ?, leave_type = ?, start_date = ?, start_time = ?,
        end_date = ?, end_time = ?, leaves_required = ?, leaves_taken = ?,
        reason = ?, approved_by = ?, application_received_by = ?
    WHERE id = ?;
  `,

  setStatus: `
    UPDATE hrms_leaves SET status = ? WHERE id = ?;
  `,

  remove: `DELETE FROM hrms_leaves WHERE id = ?;`,
};


