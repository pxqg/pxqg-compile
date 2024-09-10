/**
 * Formulate the MySQL query for a SELECT statement
 * @param {Array} columns the columns to be selected, with an empty array indicating all columns 
 * @param {String} tableName name of the table to be selected from
 * @param {Object} conditions conditions of the query, with each key being the column name and each value being the target value
 * @returns the SELECT statement
 */
exports.selectFromDB = ({ columns, tableName, conditions }) => {
    const columnsStr = columns.length === 0 ? '*' : columns.join(', ');
    const conditionsStr = Object.entries(conditions).filter(([_, val]) => val !== undefined).map(([key, val]) => `${key}='${val}'`).join(' AND ');
    return `SELECT ${columnsStr} FROM ${tableName}` + (Object.keys(conditions).length && ` WHERE ${conditionsStr}`);
}

/**
 * Formulate the MySQL query for an INSERT statement
 * @param {String} tableName name of the table to be selected from
 * @param {Object} values key-value pairs of the data to be inserted
 * @returns the INSERT statement
 */
exports.insertIntoDB = ({ tableName, values }) => {
    const columns = [], row = [];
    Object.entries(values).forEach(([key, val]) => {
        columns.push(key);
        row.push(`'${val}'`);
    });
    return `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${row.join(', ')})`;
}

/**
 * Formulate the MySQL query for an UPDATE statement
 * @param {String} tableName name of the table
 * @param {Object} values key-value pairs of the data to be modified
 * @param {Object} conditions conditions of the query, with each key being the column name and each value being the target value
 * @returns the UPDATE statement
 */
exports.updateTable = ({ tableName, values, conditions }) => {
    const valuesStr = Object.entries(values).filter(([_, val]) => val !== undefined).map(([key, val]) => `${key}='${val}'`).join(', ');
    const conditionsStr = Object.entries(conditions).filter(([_, val]) => val !== undefined).map(([key, val]) => `${key}='${val}'`).join(' AND ');
    return `UPDATE ${tableName} SET ${valuesStr}` + (Object.keys(conditions).length && ` WHERE ${conditionsStr}`);
}

/**
 * Formulate the MySQL query for an DELETE statement
 * @param {String} tableName name of the table
 * @param {Object} conditions conditions of the query, with each key being the column name and each value being the target value
 * @returns the DELETE statement
 */
exports.deleteFromTable = ({ tableName, conditions }) => {
    const conditionsStr = Object.entries(conditions).filter(([_, val]) => val !== undefined).map(([key, val]) => `${key}='${val}'`).join(' AND ');
    return `DELETE FROM ${tableName}` + (Object.keys(conditions).length && ` WHERE ${conditionsStr}`);
}

/**
 * Pick parts of the properties from an object
 * @param {Array} keys array of properties to be picked
 * @param {Object} obj the object to be picked from
 * @returns a new object with the selected properties 
 */
exports.pickProperties = (keys, obj) => {
    const res = {};
    keys.forEach(key => res[key] = obj[key]);
    return res;
}