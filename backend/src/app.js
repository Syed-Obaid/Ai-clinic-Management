const express = require('express');

const {connectDB} = require('./config/database')
const {User} = require('./model/products');
const app = express();  
app.use(express.json());

app.use('/addUser', async (req,res)=>{
    try {
        const data = req.body;
    const user = await User(data)
     await user.save();
 res.status(200).send({message: "User added successfully",data: user});
    } catch (error) {
        res.status(400).send({message: "Failed to add user", error: error.message});
    }

})

app.use('/editUser/:id', async (req,res)=>{
    try {
        const data = req.body;
        const id = req.params.id;
    const user = await User.findByIdAndUpdate(id, data, {new: true, runValidators: true});
 res.status(200).send({message: "User updated successfully",data: user});
    } catch (error) {
        res.status(400).send({message: "Failed to update user", error: error.message});
    }
})


connectDB().then(()=>{
    console.log("Database connected successfully");
    app.listen(3000,()=>{
        console.log("Server is running on port 3000");
    })
}).catch((err)=>{
    console.log("Failed to connect to database", err);
})