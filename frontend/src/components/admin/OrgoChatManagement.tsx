import React, { useState, useEffect } from "react"
import axiosInstance from "@/Service/axiosInstance"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import Swal from "sweetalert2"

// ================== Interface ==================
interface Chat {
  id: number
  question: string
  answer: string
  type: string
}

// Enum values (same as backend)
const CHATBOT_TYPES = ["ORDER_SUPPORT", "GENERAL", "HOME_SUPPORT"]

// ================== Main Component ==================
const OrgoChatManagement: React.FC = () => {
  const [chats, setChats] = useState<Chat[]>([])
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [type, setType] = useState("GENERAL")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)

  // Fetch all chats
  useEffect(() => {
    fetchChats()
  }, [])

  const fetchChats = async () => {
    try {
      const res = await axiosInstance.get<Chat[]>("/api/chatbot/all")
      setChats(res.data)
    } catch (err) {
      console.error("Error fetching chats:", err)
      Swal.fire({
        icon: "error",
        title: "Fetch Failed",
        text: "Unable to fetch chat data. Please try again later.",
      })
    }
  }

  // Open Add modal
  const handleAddClick = () => {
    setIsEditMode(false)
    setQuestion("")
    setAnswer("")
    setType("GENERAL")
    setIsDialogOpen(true)
  }

  // Open Edit modal
  const handleEditClick = (chat: Chat) => {
    setIsEditMode(true)
    setEditId(chat.id)
    setQuestion(chat.question)
    setAnswer(chat.answer)
    setType(chat.type)
    setIsDialogOpen(true)
  }

  // Add or Update chat
  const handleSave = async () => {
    if (!question.trim() || !answer.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill in both question and answer fields.",
      })
      return
    }

    try {
      if (isEditMode && editId !== null) {
        await axiosInstance.put(`/api/chatbot/update/${editId}`, {
          question,
          answer,
          type,
        })
        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Chat entry updated successfully!",
          timer: 2000,
          showConfirmButton: false,
        })
      } else {
        await axiosInstance.post("/api/chatbot/add", {
          question,
          answer,
          type,
        })
        Swal.fire({
          icon: "success",
          title: "Added!",
          text: "New chat entry added successfully!",
          timer: 2000,
          showConfirmButton: false,
        })
      }
      setIsDialogOpen(false)
      fetchChats()
    } catch (err) {
      console.error("Error saving chat:", err)
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: "Something went wrong while saving the chat entry.",
      })
    }
  }

  // Delete chat
  const handleDelete = async (id: number) => {
    const confirm = await Swal.fire({
      icon: "warning",
      title: "Are you sure?",
      text: "This chat Q&A will be permanently deleted!",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    })

    if (!confirm.isConfirmed) return

    try {
      await axiosInstance.delete(`/api/chatbot/${id}`)
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Chat entry deleted successfully!",
        timer: 2000,
        showConfirmButton: false,
      })
      fetchChats()
    } catch (err) {
      console.error("Error deleting chat:", err)
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text: "Something went wrong while deleting the chat entry.",
      })
    }
  }

  // ================== JSX ==================
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card className="shadow-lg border border-gray-200">
        <CardHeader className="flex justify-between items-center">
          <CardTitle className="text-xl font-semibold">
            OrgoChat Q&A Management
          </CardTitle>
          <Button onClick={handleAddClick}>+ Add New Q&A</Button>
        </CardHeader>
      </Card>

      {/* List Section */}
      <Card className="shadow-md border border-gray-200">
        <CardHeader>
          <CardTitle>All OrgoChat Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {chats.length === 0 ? (
            <p className="text-gray-500 text-center">No chat data found.</p>
          ) : (
            <ul className="space-y-4">
              {chats.map((chat) => (
                <li
                  key={chat.id}
                  className="border border-gray-200 p-4 rounded-lg flex justify-between items-start hover:shadow-sm transition-shadow"
                >
                  <div className="w-3/4">
                    <p className="font-semibold text-gray-900">
                      {chat.question}
                    </p>
                    <p className="text-gray-600 mt-1 text-sm">{chat.answer}</p>
                    <p className="text-xs text-blue-600 font-medium mt-2">
                      Type: {chat.type}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => handleEditClick(chat)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleDelete(chat.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Edit OrgoChat Q&A" : "Add New OrgoChat Q&A"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Input
              type="text"
              placeholder="Enter question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Textarea
              placeholder="Enter answer"
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
            {/* Type Dropdown */}
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border rounded-md p-2 text-gray-700 focus:ring-2 focus:ring-green-500 focus:outline-none"
            >
              {CHATBOT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {isEditMode ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default OrgoChatManagement
