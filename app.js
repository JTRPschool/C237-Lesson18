const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const app = express();
const port = 3000;

// Set up view engine
app.set('view engine', 'ejs');

// Enable static files
app.use(express.static('public'));

// Enable form processing
app.use(express.urlencoded({ extended: false }));

// Set up multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images'); // Directory to save uploaded files
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname); // Save file with its original name
    }
});
const upload = multer({ storage: storage });

// Set up MySQL connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Jasjoe12345!',        // update this if your MySQL root user has a password
    database: 'C237_studentlistapp'
});

connection.connect((error) => {
    if (error) {
        console.error('Error connecting to database:', error.message);
    } else {
        console.log('Connected to c237_studentlistapp database.');
    }
});

// Route to display all students
app.get('/', (req, res) => {
    const sql = 'SELECT * FROM students';
    connection.query(sql, (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving students');
        }
        res.render('index', { students: results });
    });
});

// Route to retrieve ONE student by id
app.get('/student/:id', (req, res) => {
    // Extract the student ID from the request parameters
    const studentId = req.params.id;
    const sql = 'SELECT * FROM students WHERE studentId = ?';
    // Fetch data from MySQL based on the student ID
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving student by ID');
        }
        // Check if any student with the given ID was found
        if (results.length > 0) {
            // Render HTML page with the student data
            res.render('student', { student: results[0] });
        } else {
            // If no student with the given ID was found
            res.send('Student not found');
        }
    });
});

// Route to display the addStudent form
app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});

// Route to add a new student into the database
app.post('/addStudent', upload.single('image'), (req, res) => {
    // Extract student data from the request body
    const { name, dob, contact } = req.body;
    let image;
    if (req.file) {
        image = req.file.filename; // Save only the filename
    } else {
        image = null;
    }
    const sql = 'INSERT INTO students (name, dob, contact, image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [name, dob, contact, image], (error, results) => {
        if (error) {
            console.error('Error adding student:', error);
            res.send('Error adding student');
        } else {
            res.redirect('/');
        }
    });
});

// Route to display the editStudent form (retrieve current data)
app.get('/editStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'SELECT * FROM students WHERE studentId = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving student by ID');
        }
        if (results.length > 0) {
            res.render('editStudent', { student: results[0] });
        } else {
            res.send('Student not found');
        }
    });
});

// Route to update a student in the database
app.post('/editStudent/:id', upload.single('image'), (req, res) => {
    const studentId = req.params.id;
    // Extract student data from the request body
    const { name, dob, contact } = req.body;
    let image = req.body.currentImage; // retrieve current image filename
    if (req.file) { // if new image is uploaded
        image = req.file.filename; // set image to be new image filename
    }
    const sql = 'UPDATE students SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?';
    connection.query(sql, [name, dob, contact, image, studentId], (error, results) => {
        if (error) {
            console.error('Error updating student:', error);
            res.send('Error updating student');
        } else {
            res.redirect('/');
        }
    });
});

// Route to delete a student from the database
app.get('/deleteStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'DELETE FROM students WHERE studentId = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Error deleting student:', error);
            res.send('Error deleting student');
        } else {
            res.redirect('/');
        }
    });
});



app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
