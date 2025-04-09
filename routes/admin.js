const express = require('express');
const router = express.Router();
const mysql  = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'web_dev',  //DB name
    port: '3306',
});

const users = [{
    uID: '201',
    user: 'john',
    pw: 'jb321',
  }, {
    uID: '202',
    user: 'el',
    pw: '123el',
}];

router.get('/edit',  (req, res) => { 
    if(req.session.userId){ 
        const booksql = `SELECT * FROM b_books`;
        db.query(booksql, (err, rows) => {
            if (err) throw err;
            res.render('editlist', { books: rows });
        });    
    }else{
       res.redirect('/sign');
    }
});

router.get('/sign', (req, res) => {
    res.send(`<form method='post' action='/sign'> 
                 id: <input name='user_id'> <br>
                 password: <input name='user_pw'> <br>
                 <button>login</button>`);
}); 

router.post('/sign', (req, res) => {
    const userForm = {...req.body};

    const auth = users.findIndex( (urole) => {
       return urole.uID === userForm.user_id && urole.pw === userForm.user_pw;
    });
    
   if(auth !== -1){
      const userID = users[auth].uID;
      req.session.userId = userID;
      res.redirect('/edit');
    }else{
      res.send(`The credentials are invalid.`);
   }
});

router.get('/editbook/:eid', async (req, res) => {
    const adminId = req.session.userId;
    const bookId = req.params.eid;
    
    const oneBooksql = `SELECT * FROM b_books WHERE id = ?`;
    const [bookData] =  await db.promise().query(oneBooksql, [bookId]);

    const langsql = `SELECT * FROM b_lang`;
    const [langData] =  await db.promise().query(langsql);
    const typesql = `SELECT * FROM b_type`;
    const [typeData] =  await db.promise().query(typesql);

    res.render('bookupdate', { book:bookData[0], 
                                adminId, 
                                lang:langData, 
                                types:typeData } );
    res.render('bookupdate', { book:bookData[0], adminId, lang:langData });
});

router.post('/editbook',  async (req, res) => {
    const adminId = req.session.userId;
    const fData = {...req.body};

    const updateSQL =`UPDATE b_books SET title = ?, 
                       edit_id = ?, lang_id = ?
                      WHERE id = ? `;

   await db.promise().query(updateSQL, [fData.title_field, adminId, fData.lang_field, fData.id_field]);

   await db.promise().query(`DELETE FROM b_book_type WHERE book_id = ?`, [fData.id_field]);
   
   for (let genreId in fData.genre_field) {
    let typesql = `INSERT into b_book_type (book_id, type_id) VALUES (?, ?);` ;
    await db.promise().query(typesql,[ fData.id_field, fData.genre_field[genreId] ]); 
 }

   res.send(`<p>The row with the id ... ${fData.id_field}
                    will update it's title to ... ${fData.title_field}.</p> 
                     <p>View the change via...
                     <a href='/edit'>edit books</a> </p>`);
});


router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect("/books");
}); 

module.exports = router;