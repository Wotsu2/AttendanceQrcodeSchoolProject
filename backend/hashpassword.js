const bcrypt = require('bcrypt');
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'attendance'
});

async function migratePasswords() {
    const users = [
        { username: 'Prof',    password: 'password'  },
        { username: 'Admin',   password: 'Password'  },
        { username: 'A438691', password: '12345678'  },
        { username: 'A930261', password: '12345678'  },
        { username: 'A252959', password: '12345678'  },
    ];

    for (const user of users) {
        const hash = await bcrypt.hash(user.password, 12);
        db.execute(
            'UPDATE users_tb SET p_word = ? WHERE username = ?',
            [hash, user.username],
            (err) => {
                if (err) console.log(`❌ Failed: ${user.username}`, err.message);
                else console.log(`✅ Done: ${user.username}`);
            }
        );
    }
}

migratePasswords();