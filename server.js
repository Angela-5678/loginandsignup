require('dotenv').config();

const express = require("express");
const ejs = require("ejs");
const jwt = require("jsonwebtoken");

const db = require('./config/db');
const productModel = require('./modles/product');

const app = express();


app.set('view engine', 'ejs');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.get('/', (req, res) => {
    res.send("Server Running");
});


app.get('/register', (req, res) => {
    res.render('register');
});


app.post('/register', async (req, res) => {

    try {

        const { productName, productPrice, productDescription } = req.body;

        console.log(req.body);

        const product = await productModel.create({
            productName,
            productPrice,
            productDescription
        });

        res.send({
            message: "Product Added Successfully",
            product
        });

    } catch (error) {

        console.log(error);

        res.send("Error while saving product");

    }

});

app.get('/login', (req, res) => {
    res.render('login');
});


app.post('/login', async (req, res) => {

    try {

        const { productName } = req.body;

        const product = await productModel.findOne({
            productName
        });

        if (!product) {
            return res.send("Product Not Found");
        }

       
        const token = jwt.sign("token","etjhkkjhhb");

        console.log(token);

        res.send({
            message: "Login Successfully",
        });

    } catch (error) {

        console.log(error);

        res.send("Error");

    }

});


const auth = (req, res, next) => {

    const token = req.headers.authorization;

    if (!token) {
        return res.send("Access Denied");
    }

    try {

        const verified = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        console.log(verified);

        next();

    } catch (error) {

        res.send("Invalid Token");

    }

};



app.get('/home', auth, (req, res) => {

    res.send("Welcome To Home Page");
})

app.delete('/delete', async (req, res) => {

    try {

        const { productName } = req.body;

        const deletedProduct = await productModel.findOneAndDelete({
            productName
        });

        if (!deletedProduct) {
            return res.send("Product Not Found");
        }

        res.send("The Product Deleted");

    } catch (error) {

        console.log(error);

        res.send("Error deleting product");

    }

});

app.put('/update', async (req, res) => {

    try {

        const { productName, productPrice, productDescription } = req.body;

        const updatedProduct = await productModel.findOneAndUpdate(
            { productName },
            {
                productPrice,
                productDescription
            },
            { new: true }
        );

        if (!updatedProduct) {
            return res.send("Product Not Found");
        }

        res.send({
            message: "Product Updated Successfully",
            updatedProduct
        });

    } catch (error) {

        console.log(error);

        res.send("Error updating product");

    }

});


app.listen(process.env.PORT, () => {

    console.log(`Server running on port ${process.env.PORT}`);

});


