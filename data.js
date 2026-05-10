const users = [
  {
    id: "1",
    name: "Ahmed",
    age: 22,
  },
  {
    id: "2",
    name: "Sara",
    age: 25,
  },
];

const posts = [
  {
    id: "1",
    title: "First Post",
    content: "Hello GraphQL",
    userId: "1",
  },
];

const comments = [
  {
    id: "1",
    text: "Nice post!",
    userId: "2",
    postId: "1",
  },
];

module.exports = {
  users,
  posts,
  comments,
};