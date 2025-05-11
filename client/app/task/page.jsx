"use client";

import TaskList from "@/components/ui/list/TaskList";
import { useTodoListsContext } from "@/contexts/TodoListContext";
import { useDragContext } from "@/contexts/DragContext";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import Sidebar from "@/components/ui/sidebar/Sidebar";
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
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "react-toastify";

function SortableItem({ list, id }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      style={style}
      className="flex flex-col w-80 justify-items align-items group"
    >
      {/* Drag handle - only visible on hover */}
      <div
        ref={setNodeRef}
        className="relative top-[22px] mx-auto w-[50%] h-1 bg-zinc-400 rounded-full 
        cursor-grab active:cursor-grabbing flex items-center justify-center z-5 
        opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        {...attributes}
        {...attributes}
        {...listeners}
      >
        {/* Empty span - the div itself is the line */}
      </div>

      {/* TaskList content */}
      <TaskList list={list} tasks={list.tasks} isLoadingTasks={!list} />
    </div>
  );
}

export default function TasksPage() {
  const {
    todoLists,
    isLoading: todoListsLoading,
    error,
    addTodoList,
    editTodoList,
  } = useTodoListsContext();
  // State for view mode: 'all', 'daily', 'weekly'
  const [viewMode, setViewMode] = useState("all");
  // State for aggregated view
  const [isAggregated, setIsAggregated] = useState(false);

  // State for ordered lists and dragging
  const [orderedLists, setOrderedLists] = useState([]);

  const { isDragging } = useDragContext();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Function to filter tasks based on the view mode
  const filterTasksByDueDate = (tasks, mode) => {
    if (!tasks || mode === "all") return tasks;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (7 - today.getDay()));

    return tasks.filter((task) => {
      if (!task.dueDate) return false;

      const taskDueDate = new Date(task.dueDate);
      taskDueDate.setHours(0, 0, 0, 0);

      if (mode === "daily") {
        return taskDueDate.getTime() === today.getTime();
        // Only update if not in the middle of a drag operation
      }

      if (mode === "weekly") {
        return taskDueDate >= today && taskDueDate <= endOfWeek;
      }

      return true;
    });
  };

  // Update orderedLists when todoLists changes, sort by position
  useEffect(() => {
    if (todoLists) {
      const visibleLists = todoLists.filter((list) => list.isViewing);
      const sortedLists = [...visibleLists].sort((a, b) => {
        const posA =
          a.position !== undefined ? a.position : Number.MAX_SAFE_INTEGER;
        const posB =
          b.position !== undefined ? b.position : Number.MAX_SAFE_INTEGER;
        return posA - posB;
      });

      if (!isDragging.current) {
        setOrderedLists(sortedLists);
      }
    }
  }, [todoLists]);

  // Function to update positions in the backend after drag
  const updatePositions = async (reorderedLists) => {
    try {
      const updatePromises = reorderedLists.map((list, index) =>
        editTodoList(list._id, { position: index })
      );
      await Promise.all(updatePromises);
    } catch (error) {
      console.error("Error updating list positions:", error);
    } finally {
      isDragging.current = false;
    }
  };

  // Process lists to filter tasks based on view mode
  const processedLists = orderedLists.map((list) => ({
    ...list,
    tasks: filterTasksByDueDate(list.tasks, viewMode),
  }));

  // Create aggregated view data when needed
  const aggregatedTasks = isAggregated
    ? {
        _id: processedLists.find((list) => list.isViewing)?._id || "none",
        listName: "All Tasks",
        tasks: processedLists
          .filter((list) => list.isViewing)
          .flatMap((list) =>
            (list.tasks || []).map((task) => ({
              ...task,
              originalListId: list._id,
              originalListName: list.listName,
            }))
          )
          .sort((a, b) => {
            if (!b.dueDate) return -1;

            return new Date(a.dueDate) - new Date(b.dueDate);
          }),
        isViewing: true,
      }
    : null;

  const handleAddTodoList = async (listName) => {
    try {
      // Add new list with position at the end
      const position = orderedLists.length;
      await addTodoList(listName, position);
      toast.success("List added successfully! You can start adding tasks.", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        style: {
          fontSize: "0.85rem",
          borderRadius: "12px",
          fontFamily: "inherit",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        },
      });
    } catch (error) {
      console.error("Error adding todo list:", error);
    }
  };

  const isLoading = todoListsLoading;

  // Function to handle when a list is toggled in the sidebar
  const handleToggleViewing = async (list) => {
    try {
      await editTodoList(list._id, { isViewing: !list.isViewing });
    } catch (error) {
      console.error("Error adding updating todo list:", error);
    }
  };

  function handleDragEnd(event) {
    const { active, over } = event;

    if (active.id !== over.id) {
      isDragging.current = true;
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
    isDragging.current = true;
  }

  return (
    <ProtectedUserRoute>
      {isLoading ? (
        <div className="flex flex-col min-h-[65vh] items-center justify-center text-white">
          <ClipLoader color="#ffffff" size={75} />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center h-screen text-white">
          <h1>Error: {error.message}</h1>
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-6">
          <div className="flex gap-4 overflow-x-auto custom-scrollbar overflow-y-hidden">
            <Sidebar
              lists={todoLists}
              handleToggleViewing={handleToggleViewing}
              handleAddTodoList={handleAddTodoList}
              viewMode={viewMode}
              setViewMode={setViewMode}
              isAggregated={isAggregated}
              setIsAggregated={setIsAggregated}
            />

            {isAggregated ? (
              // Render aggregated view - centered and wider
              <motion.div
                className="flex justify-center w-full"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: 0.8,
                  transition: { duration: 0.1 },
                }}
                transition={{ duration: 0.4 }}
              >
                <motion.div className="flex flex-col w-[600px]" layout>
                  <TaskList
                    list={aggregatedTasks}
                    tasks={aggregatedTasks.tasks}
                    isLoadingTasks={isLoading}
                    isAggregated={true}
                  />
                </motion.div>
              </motion.div>
            ) : (
              // Render regular sortable lists
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
                onDragStart={handleDragStart}
              >
                <SortableContext
                  items={processedLists.map((list) => list._id)}
                  strategy={horizontalListSortingStrategy}
                >
                  <div className="flex gap-4">
                    <AnimatePresence>
                      {processedLists
                        .filter((list) => {
                          if (!list.isViewing) return false;
                          if (
                            viewMode !== "all" &&
                            (!list.tasks || list.tasks.length === 0)
                          ) {
                            return false;
                          }
                          return true;
                        })
                        .map((list) => (
                          <motion.div
                            key={list._id}
                            layout={!isDragging.current}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{
                              opacity: 0,
                              scale: 0.8,
                              transition: { duration: 0.1 },
                            }}
                            transition={{ duration: 0.4 }}
                          >
                            <SortableItem
                              key={list._id}
                              id={list._id}
                              list={list}
                            />
                          </motion.div>
                        ))}
                    </AnimatePresence>
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </div>
      )}
    </ProtectedUserRoute>
  );
}
