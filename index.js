const express = require("express");

const mongoose = require("mongoose");

const dotenv = require("dotenv");

const { graphqlHTTP } = require("express-graphql");

const schema = require("./schema");

dotenv.config();

const app = express();

mongoose
  .connect(process.env.MONGO_URI)

  .then(() => {
    console.log("MongoDB Connected");
  })

  .catch((err) => {
    console.log(err);
  });

app.use(
  "/graphql",

  graphqlHTTP({
    schema,
    graphiql: true,
  })
);

app.listen(4000, () => {
  console.log("Server running on port 4000");
});