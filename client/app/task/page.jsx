"use client";

import TaskList from "@/components/ui/TaskList";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { TaskSidebar } from "@/components/ui/TasksSidebar";
import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableItem({ list, id }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div style={style} className="flex flex-col w-80 relative">
      {/* Long straight line drag handle across the top */}
      <div
        ref={setNodeRef}
        className="absolute top-[10px] left-15 w-[72%] h-1 bg-zinc-400 hover:bg-zinc-500 rounded-full cursor-grab active:cursor-grabbing flex items-center justify-center z-10"
        {...attributes}
        {...listeners}
      >
        {/* Empty span - the div itself is the line */}
      </div>

      {/* The task list remains non-draggable */}
      <TaskList
        name={list.listName}
        tasks={list.tasks}
        isLoadingTasks={!list}
      />
    </div>
  );
}

export default function TasksPage() {
  const {
    todoLists,
    isLoading: todoListsLoading,
    error,
    addTodoList,
    editList,
  } = useTodoListsContext();
  const [orderedLists, setOrderedLists] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Update orderedLists when todoLists changes, sort by position
  useEffect(() => {
    if (todoLists) {
      const visibleLists = todoLists.filter((list) => list.isViewing);
      // Sort lists by position value
      const sortedLists = [...visibleLists].sort((a, b) => {
        // If position doesn't exist, default to a high value
        const posA =
          a.position !== undefined ? a.position : Number.MAX_SAFE_INTEGER;
        const posB =
          b.position !== undefined ? b.position : Number.MAX_SAFE_INTEGER;
        return posA - posB;
      });

      // Only update if not in the middle of a drag operation
      // or if lengths differ (lists added/removed)
      if (!isDragging || sortedLists.length !== orderedLists.length) {
        setOrderedLists(sortedLists);
      }
    }
  }, [todoLists]);

  // Function to update positions in the backend after drag
  const updatePositions = async (reorderedLists) => {
    try {
      // Update each list's position in the backend
      const updatePromises = reorderedLists.map((list, index) => {
        return editList(list._id, { position: index });
      });

      await Promise.all(updatePromises);
      // Once all updates are complete, set isDragging to false
      setIsDragging(false);
    } catch (error) {
      console.error("Error updating list positions:", error);
      setIsDragging(false);
    }
  };

  const handleAddTodoList = async (listName) => {
    try {
      // Add new list with position at the end
      const position = orderedLists.length;
      await addTodoList(listName, position);
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  };

  const isLoading = todoListsLoading;

  // Function to handle when a list is toggled in the sidebar
  const handleToggleViewing = async (list) => {
    try {
      await editList(list._id, { isViewing: !list.isViewing });
    } catch (error) {
      console.error("Error adding updating todo list:", error);
    }
  };

  function handleDragEnd(event) {
    const { active, over } = event;

    if (active.id !== over.id) {
      setIsDragging(true); // Set drag state to true
      setOrderedLists((items) => {
        const oldIndex = items.findIndex((item) => item._id === active.id);
        const newIndex = items.findIndex((item) => item._id === over.id);

        const newOrderedLists = arrayMove(items, oldIndex, newIndex);

        // Update positions in the backend
        updatePositions(newOrderedLists);

        return newOrderedLists;
      });
    }
  }

  // Add drag start handler to set the dragging state
  function handleDragStart() {
    setIsDragging(true);
  }

  return (
    <ProtectedUserRoute>
      {isLoading ? (
        <div className="flex flex-col min-h-[50vh] items-center justify-center text-white">
          <ClipLoader color="#ffffff" size={50} />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-screen text-white">
          <h1>Error: {error.message}</h1>
        </div>
      ) : (
        <div className="flex gap-4 p-6 overflow-x-auto custom-scrollbar">
          <TaskSidebar
            lists={todoLists}
            handleToggleViewing={handleToggleViewing}
            handleAddTodoList={handleAddTodoList}
          />

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            onDragStart={handleDragStart}
          >
            <div className="flex gap-4">
              <SortableContext
                items={orderedLists.map((list) => list._id)}
                strategy={horizontalListSortingStrategy}
              >
                {orderedLists.map((list) => (
                  <SortableItem key={list._id} id={list._id} list={list} />
                ))}
              </SortableContext>
            </div>
          </DndContext>
        </div>
      )}
    </ProtectedUserRoute>
  );
}
