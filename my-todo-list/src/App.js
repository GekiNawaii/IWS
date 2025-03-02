import React, {useState} from "react";
import "./App.css";
import TodoItem from "./components/TodoItem"; // Assuming TodoItem is already created
import "./components/TodoItem.css"; // Assuming TodoItem.css is already created

function generateID() {
    return "_" + Math.random().toString(36).substr(2, 9);
}

function App() {
    const [todos, setTodos] = useState([
        // { id: generateID(), text: "Learn React", completed: false },
        // { id: generateID(), text: "Learn Firebase", completed: false },
        // { id: generateID(), text: "Learn GraphQL", completed: false },
    ]);

    const [newTodoText, setNewTodoText] = useState('');

    const handleInputChange = (event) => setNewTodoText(event.target.value);

    const handleAddTodo = () => {
        if (newTodoText.trim() !== '') {
            setTodos(
                (prevTodos) => {
                    return [...prevTodos, { 
                        id: generateID(), 
                        text: newTodoText, 
                        completed: false }
                    ];
                }
            );
            setNewTodoText('');
        }
    };

    // const handleToggleTodo = (id) => {
    //     setTodos((prevTodos) =>  
    //         prevTodos.map(
    //             (todos) =>
    //                 todos.id === id ? { ...todos, completed: !todos.completed } : todos
    //         )
    //     )
    // };
    //  Không cần thiết do đã được xử lý trong TodoItem
  
    return (
        <div className="app">
            <h1>My To-Do List</h1>
            <div className="input-container">
                <input 
                    type="text" 
                    value={newTodoText} 
                    onChange={handleInputChange} 
                    placeholder="Add new todo item"
                /> 
                <button onClick={handleAddTodo}>Add Todo</button>
            </div>
        <ul>
            {todos.map((todo) => 
                <TodoItem 
                key={todo.id} 
                id={todo.id} 
                text={todo.text} 
                completed={todo.completed} 
                // onToggle={() => handleToggleTodo(todos.id)} 
                // Không cần thiết do đã được xử lý trong TodoItem
                />
            )}
        </ul>
    </div>
  );
}

export default App;