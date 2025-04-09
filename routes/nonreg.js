const express = require('express');
const router = express.Router();
const mysql  = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root', //'' if Windows OS
    database: 'web_dev',  //DB name
    port: '3306', //3306 if Windows OS
});

router.get('/books',  (req, res) => {
    const booksql = `SELECT * FROM b_books`;

    const adminId = req.session.userId;
    //console.log(adminId);
    db.query(booksql, (err, rows) => {
        if (err) throw err;
        res.render('booklist', { books: rows, adminId });
    }); 
});

router.get('/book/:myid', async (req, res) => {
    const bookId = req.params.myid;

    const booksql = `SELECT b_books.title, b_books.author,
                      b_books.img_uri, b_lang.language, b_books.edit_id 
                    FROM b_books 
                      INNER JOIN b_lang
                    ON b_books.lang_id = b_lang.id
                      WHERE b_books.id = ?`;

    const [bookData] = await db.promise().query(booksql, [bookId]);
     
    const typessql = `SELECT b_type.genre FROM b_book_type INNER JOIN
                        b_type ON
                        b_book_type.type_id = b_type.id
                      WHERE book_id =  ? `;
    const [genreData] = await db.promise().query(typessql, [bookId]);

    res.render('book', { books: bookData, genres: genreData });
});


module.exports = router;