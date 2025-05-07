import { connectDB } from "@/lib/db";
import User from "@/models/userModel";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PATCH(req, { params }) {
  try {
    const { listId, taskId } = params;
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return new Response(JSON.stringify({ message: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const updates = await req.json();

    await connectDB();

    const result = await User.findOneAndUpdate(
      {
        _id: session.user.id,
        "lists._id": listId,
        "lists.tasks._id": taskId,
      },
      {
        $set: {
          "lists.$[list].tasks.$[task].completed": updates.completed,
          // Add other fields that might need updating
          "lists.$[list].tasks.$[task].priority": updates.priority,
          "lists.$[list].tasks.$[task].startTime": updates.startTime,
          "lists.$[list].tasks.$[task].endTime": updates.endTime,
          "lists.$[list].tasks.$[task].dueDate": updates.dueDate,
        },
      },
      {
        arrayFilters: [{ "list._id": listId }, { "task._id": taskId }],
        new: true,
      }
    );

    if (!result) {
      return new Response(JSON.stringify({ message: "Task not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Find the updated task to return
    const updatedList = result.lists.find(
      (list) => list._id.toString() === listId
    );
    const updatedTask = updatedList?.tasks.find(
      (task) => task._id.toString() === taskId
    );

    return new Response(JSON.stringify(updatedTask), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error updating task:", error);
    return new Response(JSON.stringify({ message: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
