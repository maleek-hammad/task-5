const mySQL = require("mysql2")
const express = require("express")
const app = express()
const port = 3000



// connection with database 
const db = mySQL.createConnection({
    host:"localhost",
    port:"3306",
    user:"root",
    password:"",
    database:"retail_store"
})
db.connect((error)=>{
    if (error) {
        console.log(`failed connect`);
    }
    else{
        console.log(` connection sucessful `);
    }
})

// 2- Add a column “Category” to the Products table.


app.post('/',(req,res,next)=>{
    db.query('ALTER TABLE Products ADD Category Varchar (250)',(err,result,fildes)=>{
        if (err) {
            console.log(err);
            
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
        
    })
})


//  Remove the “Category” column from Products. 
app.post('/user',(req,res,next)=>{
    db.query('ALTER TABLE Products DROP Category ',(err,result,fildes)=>{
        if (err) {
            console.log(err);
            
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
        
    })
})


// Change “ContactNumber” column in Suppliers to VARCHAR (15).

app.post('/update',(req,res,next)=>{
    db.execute('ALTER TABLE Suppliers MODIFY Supp_ContactNumber VARCHAR(15) ',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Add a NOT NULL constraint to ProductName

app.post('/modify',(req,res,next)=>{
    db.execute('ALTER TABLE Products MODIFY Prod_name VARCHAR(200) NOT NULL ',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

/*
6- Perform Basic Inserts: (0.5 Grade)
a. Add a supplier with the name 'FreshFoods' and contact number '01001234567'.
b. Insert the following three products, all provided by 'FreshFoods':
i. 'Milk' with a price of 15.00 and stock quantity of 50.
ii. 'Bread' with a price of 10.00 and stock quantity of 30.
iii. 'Eggs' with a price of 20.00 and stock quantity of 40.
c. Add a record for the sale of 2 units of 'Milk' made on '2025-05-20'.
*/ 


// a. Add a supplier with the name 'FreshFoods' and contact number '01001234567'.

app.post('/insert',(req,res,next)=>{
    db.execute('INSERT INTO Suppliers (Supp_Name,Supp_ContactNumber) VALUE ("FreshFoods",01001234567) ',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})
// b. Insert the following three products, all provided by 'FreshFoods':

app.post('/insert/product',(req,res,next)=>{
    db.execute(`
        
        INSERT INTO Products (Prod_name, Prod_price, Prod_Stock_Quantity, Supplier_ID )
        VALUES
            ('Milk', 15.00, 50, (SELECT Supp_ID FROM Suppliers WHERE Supp_Name='FreshFoods')),
            ('Bread', 10.00, 30, (SELECT Supp_ID FROM Suppliers WHERE Supp_Name='FreshFoods')),
            ('Eggs', 20.00, 40, (SELECT Supp_ID FROM Suppliers WHERE Supp_Name='FreshFoods'))`
        
        ,
        (err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})


// 7- Update the price of 'Bread' to 25.00

app.post('/update/product',(req,res,next)=>{
    db.execute('UPDATE Products SET  Prod_price = 25.00 WHERE Prod_name = "Bread"',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

//  Delete the product 'Eggs'.

app.delete('/delete/product',(req,res,next)=>{
    db.execute('DELETE FROM  Products WHERE Prod_name = "Bread"',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Retrieve the total quantity sold for each product.

app.get('/quantity',(req,res,next)=>{
    db.execute('SELECT Sale_ Quantity_Sold FROM Sales AS s right join Products AS p  ON p.Prod_ID  = s.Product_ID ',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Get the product with the highest stock. 

app.get('/product',(req,res,next)=>{
    db.execute('SELECT * FROM Products ORDER BY Prod_Stock_Quantity DESC LIMIT 1 ',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Find suppliers with names starting with 'F'.

app.get('/supp',(req,res,next)=>{
    db.execute('SELECT * FROM Suppliers WHERE Supp_Name LIKE "F%" ',(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Show all products that have never been sold


app.get('/sale',(req,res,next)=>{
    db.execute('SELECT * FROM Products as p left join Sales as s ON p.Prod_ID  = s.Product_ID WHERE s.Product_ID = NULL '
        ,(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Get all sales along with product name and sale date

app.get('/sales',(req,res,next)=>{
    db.execute('SELECT 	Prod_name , Sale_Date  FROM Products as p Right join Sales as s ON p.Prod_ID  = s.Product_ID  '
        ,(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})


// Create a user “store_manager” and give them SELECT, INSERT, and UPDATE permissions on all tables. 

app.post('/create/User',(req,res,next)=>{
    db.execute(`CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'password123';`
        ,(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

app.post('/access',(req,res,next)=>{
    db.execute(`GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost'`
        ,(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// Revoke UPDATE permission from “store_manager

app.post('/revoke',(req,res,next)=>{
    db.execute(`REVOKE  UPDATE ON retail_store.* FROM 'store_manager'@'localhost'`
        ,(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})

// -Grant DELETE permission to “store_manager” only on the Sales table


app.post('/access/delete',(req,res,next)=>{
    db.execute(`GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost'`
        ,(err,result,fildes)=>{
        if (err) {
            return res.status(500).json({message:"failed",err})
        }
        return res.status(200).json({message:"sucess",result})
    })
})























app.listen(port,()=>{
    console.log(`server is run on port ${port}`);
    
})