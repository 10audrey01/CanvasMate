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
        _id: {
          type: Schema.Types.Mixed, // Allow both Canvas ID (string) and MongoDB ObjectId (ObjectId)
          default: function () {
            return this.type === "canvas"
              ? this._id
              : new mongoose.Types.ObjectId();
          },
        },
        listName: { type: String, required: true },
        colour: { type: String, required: true },
        type: {
          type: String,
          enum: ["canvas", "custom"],
          default: "custom",
        },
        isViewing: {
          type: Boolean,
          default: true,
        },
        position: {
          type: Number,
          default: 0,
        },
        tasks: [
          {
            _id: {
              type: Schema.Types.Mixed, // Allow both Canvas ID (string) and MongoDB ObjectId (ObjectId)
              default: function () {
                return this.type === "canvas"
                  ? this._id
                  : new mongoose.Types.ObjectId();
              },
            },
            taskName: { type: String, default: "" },
            priority: {
              type: String,
              enum: ["Low", "Medium", "High"],
              default: "Medium",
            },
            dueDate: {
              type: Date,
            },
            startTime: {
              type: Date, 
            },
            endTime: {
              type: Date,
            },
            completed: {
              type: Boolean,
              default: false,
            },
            description: {
              type: String,
            },
            subtasks: [
              {
                _id: {
                  type: Schema.Types.ObjectId,
                  default: function () {
                    return new mongoose.Types.ObjectId();
                  },
                },
                name: { type: String, required: true },
                  priority: {
                    type: String,
                    enum: ["Low", "Medium", "High"],
                    default: "Medium", 
                  },
                  completed: { type: Boolean, default: false },
                  startTime: {
                    type: Date, 
                  },
                  endTime: {
                    type: Date,
                  },
                  dueDate: {
                    type: Date,
                  },
                  description: {
                    type: String,
                  },
              },
            ],
            pointsPossible: {
              type: String,
              default: null,
            },
            type: {
              type: String,
              enum: ["canvas", "custom"],
              default: "custom",
            },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
