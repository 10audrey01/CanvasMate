import mongoose from "mongoose";

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    accessToken: {
      type: String,
    },
    todoLists: [
        {
          listName: { type: String, required: true },
          tasks: [
            {
              taskName: { type: String, default: "" },
              priority: {
                type: String,
                enum: ["low", "medium", "high"], 
                default: "medium",
              },
              dueDate: {
                type: Date,
              },
              completed: {
                type: Boolean,
                default: false,
              },
              subtasks: [
                {
                  name: { type: String, required: true },
                  completed: { type: Boolean, default: false },
                },
              ],
            },
          ],
        },
      ],
    },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;