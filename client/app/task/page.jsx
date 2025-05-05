"use client";

import TaskList from "@/components/ui/TaskList";
import useCourses from "@/hooks/useCourses";
import useAssignments from "@/hooks/useAssignments";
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
    <div ref={setNodeRef} style={style} className="flex flex-col">
      <div
        className="h-6 bg-gray-700 rounded-t-md flex items-center justify-center cursor-grab"
        {...attributes}
        {...listeners}
      >
        <div className="w-10 h-1 bg-gray-500 rounded-full"></div>
      </div>
      <TaskList
        key={list._id}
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

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Update orderedLists when todoLists changes
  useEffect(() => {
    if (todoLists) {
      setOrderedLists(todoLists.filter((list) => list.isViewing));
    }
  }, [todoLists]);

  const handleAddTodoList = async (listName) => {
    try {
      await addTodoList(listName);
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
      setOrderedLists((items) => {
        const oldIndex = items.findIndex((item) => item._id === active.id);
        const newIndex = items.findIndex((item) => item._id === over.id);

        return arrayMove(items, oldIndex, newIndex);
      });
    }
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
