const graphql = require("graphql");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const User = require("./models/User");

const Post = require("./models/Post");

const Comment = require("./models/Comment");

const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLSchema,
  GraphQLList,
  GraphQLID,
  GraphQLInt,
  GraphQLNonNull,
} = graphql;


// TYPES

const UserType = new GraphQLObjectType({
  name: "User",

  fields: () => ({
    id: { type: GraphQLID },

    name: { type: GraphQLString },

    email: { type: GraphQLString },

    age: { type: GraphQLInt },

    posts: {
      type: new GraphQLList(PostType),

      resolve(parent) {
        return Post.find({
          userId: parent.id,
        });
      },
    },
  }),
});


const PostType = new GraphQLObjectType({
  name: "Post",

  fields: () => ({
    id: { type: GraphQLID },

    title: { type: GraphQLString },

    content: { type: GraphQLString },

    user: {
      type: UserType,

      resolve(parent) {
        return User.findById(
          parent.userId
        );
      },
    },

    comments: {
      type: new GraphQLList(CommentType),

      resolve(parent) {
        return Comment.find({
          postId: parent.id,
        });
      },
    },
  }),
});


const CommentType = new GraphQLObjectType({
  name: "Comment",

  fields: () => ({
    id: { type: GraphQLID },

    text: { type: GraphQLString },

    user: {
      type: UserType,

      resolve(parent) {
        return User.findById(
          parent.userId
        );
      },
    },

    post: {
      type: PostType,

      resolve(parent) {
        return Post.findById(
          parent.postId
        );
      },
    },
  }),
});


// QUERIES

const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",

  fields: {

    // USERS

    getAllUsers: {
      type: new GraphQLList(UserType),

      resolve() {
        return User.find();
      },
    },

    getUserById: {
      type: UserType,

      args: {
        id: { type: GraphQLID },
      },

      resolve(parent, args) {
        return User.findById(args.id);
      },
    },

    // POSTS

    getAllPosts: {
      type: new GraphQLList(PostType),

      resolve() {
        return Post.find();
      },
    },

    getPostById: {
      type: PostType,

      args: {
        id: { type: GraphQLID },
      },

      resolve(parent, args) {
        return Post.findById(args.id);
      },
    },

    // COMMENTS

    getAllComments: {
      type: new GraphQLList(CommentType),

      resolve() {
        return Comment.find();
      },
    },

    getCommentById: {
      type: CommentType,

      args: {
        id: { type: GraphQLID },
      },

      resolve(parent, args) {
        return Comment.findById(args.id);
      },
    },
  },
});


// MUTATIONS

const Mutation = new GraphQLObjectType({
  name: "Mutation",

  fields: {

    // REGISTER

    register: {
      type: UserType,

      args: {
        name: {
          type: new GraphQLNonNull(GraphQLString),
        },

        email: {
          type: new GraphQLNonNull(GraphQLString),
        },

        password: {
          type: new GraphQLNonNull(GraphQLString),
        },

        age: {
          type: GraphQLInt,
        },
      },

      async resolve(parent, args) {

        const existingUser =
          await User.findOne({
            email: args.email,
          });

        if (existingUser) {
          throw new Error(
            "Email already exists"
          );
        }

        const hashedPassword =
          await bcrypt.hash(
            args.password,
            10
          );

        const user = new User({
          name: args.name,

          email: args.email,

          password: hashedPassword,

          age: args.age,
        });

        await user.save();

        return user;
      },
    },


    // LOGIN

    login: {
      type: GraphQLString,

      args: {
        email: {
          type: new GraphQLNonNull(GraphQLString),
        },

        password: {
          type: new GraphQLNonNull(GraphQLString),
        },
      },

      async resolve(parent, args) {

        const user =
          await User.findOne({
            email: args.email,
          });

        if (!user) {
          throw new Error(
            "Invalid email"
          );
        }

        const isMatch =
          await bcrypt.compare(
            args.password,
            user.password
          );

        if (!isMatch) {
          throw new Error(
            "Invalid password"
          );
        }

        const token = jwt.sign(
          {
            id: user._id,

            email: user.email,
          },

          process.env.JWT_SECRET,

          {
            expiresIn: "7d",
          }
        );

        return token;
      },
    },


    // POSTS

    addPost: {
      type: PostType,

      args: {
        title: {
          type: new GraphQLNonNull(GraphQLString),
        },

        content: {
          type: new GraphQLNonNull(GraphQLString),
        },

        userId: {
          type: new GraphQLNonNull(GraphQLID),
        },
      },

      async resolve(parent, args) {

        const post = new Post({
          title: args.title,

          content: args.content,

          userId: args.userId,
        });

        await post.save();

        return post;
      },
    },


    // COMMENTS

    addComment: {
      type: CommentType,

      args: {
        text: {
          type: new GraphQLNonNull(GraphQLString),
        },

        userId: {
          type: new GraphQLNonNull(GraphQLID),
        },

        postId: {
          type: new GraphQLNonNull(GraphQLID),
        },
      },

      async resolve(parent, args) {

        const comment =
          new Comment({
            text: args.text,

            userId: args.userId,

            postId: args.postId,
          });

        await comment.save();

        return comment;
      },
    },


    // DELETE USER

    deleteUser: {
      type: UserType,

      args: {
        id: { type: GraphQLID },
      },

      async resolve(parent, args) {

        return await User.findByIdAndDelete(
          args.id
        );
      },
    },


    // DELETE POST

    deletePost: {
      type: PostType,

      args: {
        id: { type: GraphQLID },
      },

      async resolve(parent, args) {

        return await Post.findByIdAndDelete(
          args.id
        );
      },
    },


    // DELETE COMMENT

    deleteComment: {
      type: CommentType,

      args: {
        id: { type: GraphQLID },
      },

      async resolve(parent, args) {

        return await Comment.findByIdAndDelete(
          args.id
        );
      },
    },
  },
});


module.exports = new GraphQLSchema({
  query: RootQuery,

  mutation: Mutation,
});