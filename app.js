require("dotenv").config();
const express = require("express");
const jwt = require("jsonwebtoken");
const path = require("path");
const app = express();
const { generateAccesToken, authenticateToken } = require("./middlewares/auth");
const cookieParser = require("cookie-parser");

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));
app.use(express.static(path.join(__dirname, "public")));

const name = "krishtina";
const password = "123";

let refreshTokens = [];
const posts = [
  {
    username: "krishtina",
    title: "Post 1",
  },
  {
    username: "Bibek",
    title: "Post 2",
  },
];

app.get("/", async (req, res) => {
  res.sendFile("index.html");
});

app.post("/", async (req, res) => {
  const username = req.body.username;
  const pass = req.body.password;

  if (username === name && pass === password) {
    const user = { name: username };
    const accessToken = generateAccesToken(user);
    const refreshToken = jwt.sign(user, process.env.REFRESH_TOKEN_SECRET);
    refreshTokens.push(refreshToken);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "strict",
    });

    res.json({ accessToken: accessToken });
  } else {
    res.sendStatus(400);
  }
  //creating payload for jwt
});

app.post("/token", async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  console.log("refresh token from cookie is: ", refreshToken);
  if (refreshToken == null) return res.sendStatus(401);

  if (!refreshTokens.includes(refreshToken)) return res.sendStatus(403);
  jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    const accessToken = generateAccesToken({ name: user.name });
    res.json({ accessToken: accessToken });
  });
});

app.get("/posts", authenticateToken, async (req, res) => {
  res.json(posts.filter((post) => post.username === req.user.name));
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
