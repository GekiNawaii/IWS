import React, { useState } from "react";
import "./TodoItem.css";

const TodoItem = ({text, completed}) => {
    const [isCompleted, setIsCompleted] = useState(completed);

    const toggleCompleted = () => setIsCompleted(!isCompleted);
    // Xử lý sự kiện khi người dùng click vào checkbox hoặc text, thay cho onToggle trong App.js

    const itemStyle = {
        textDecoration: isCompleted ? "line-through" : "none",
        cursor: "pointer",
        padding: "10px",
        border: "1px solid #ccc",
        marginBotton: "8px"
    }

    return (
        <div style={{ display: "flex", justifyContent: "auto" }}>
            <li style={itemStyle} onClick={toggleCompleted}>

                {" "}
                {text}
                {" "}
            </li>
            <input type="checkbox" checked={isCompleted} onChange={toggleCompleted} />
        </div>
    );
}

export default TodoItem;