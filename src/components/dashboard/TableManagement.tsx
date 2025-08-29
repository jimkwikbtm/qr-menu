"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { 
  Plus, 
  QrCode, 
  Download, 
  Users, 
  Edit,
  Trash2,
  Clock
} from "lucide-react"

interface Branch {
  id: string
  name: string
}

interface TableData {
  id: string
  number: number
  capacity: number
  qrCode: string
  isActive: boolean
  branch: {
    id: string
    name: string
  }
  _count: {
    orders: number
  }
}

interface TableManagementProps {
  branches: Branch[]
}

export default function TableManagement({ branches }: TableManagementProps) {
  const [tables, setTables] = useState<TableData[]>([])
  const [selectedBranch, setSelectedBranch] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newTable, setNewTable] = useState({ branchId: "", number: "", capacity: "" })
  const { toast } = useToast()

  useEffect(() => {
    if (branches.length > 0) {
      setSelectedBranch(branches[0].id)
    }
  }, [branches])

  useEffect(() => {
    if (selectedBranch) {
      fetchTables()
    }
  }, [selectedBranch])

  const fetchTables = async () => {
    if (!selectedBranch) return

    try {
      setIsLoading(true)
      const response = await fetch(`/api/tables?branchId=${selectedBranch}`)
      if (!response.ok) {
        throw new Error('Failed to fetch tables')
      }
      const data = await response.json()
      setTables(data)
    } catch (error) {
      console.error('Error fetching tables:', error)
      toast({
        title: "Error",
        description: "Failed to load tables",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateTable = async () => {
    if (!newTable.branchId || !newTable.number || !newTable.capacity) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields",
        variant: "destructive"
      })
      return
    }

    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          branchId: newTable.branchId,
          number: parseInt(newTable.number),
          capacity: parseInt(newTable.capacity)
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create table')
      }

      const data = await response.json()
      toast({
        title: "Success",
        description: "Table created successfully"
      })

      // Reset form and close dialog
      setNewTable({ branchId: "", number: "", capacity: "" })
      setIsCreateDialogOpen(false)
      
      // Refresh tables list
      fetchTables()
    } catch (error) {
      console.error('Error creating table:', error)
      toast({
        title: "Error",
        description: "Failed to create table",
        variant: "destructive"
      })
    }
  }

  const handleRegenerateQR = async (tableId: string) => {
    try {
      const response = await fetch(`/api/tables/${tableId}/qrcode`, {
        method: 'POST'
      })

      if (!response.ok) {
        throw new Error('Failed to regenerate QR code')
      }

      const data = await response.json()
      toast({
        title: "Success",
        description: "QR code regenerated successfully"
      })

      // Refresh tables list
      fetchTables()
    } catch (error) {
      console.error('Error regenerating QR code:', error)
      toast({
        title: "Error",
        description: "Failed to regenerate QR code",
        variant: "destructive"
      })
    }
  }

  const downloadQR = (qrCode: string, tableNumber: number) => {
    const link = document.createElement('a')
    link.download = `table-${tableNumber}-qr.png`
    link.href = qrCode
    link.click()
  }

  const toggleTableStatus = async (tableId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/tables/${tableId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ isActive: !currentStatus })
      })

      if (!response.ok) {
        throw new Error('Failed to update table status')
      }

      toast({
        title: "Success",
        description: `Table ${!currentStatus ? 'activated' : 'deactivated'} successfully`
      })

      // Refresh tables list
      fetchTables()
    } catch (error) {
      console.error('Error updating table status:', error)
      toast({
        title: "Error",
        description: "Failed to update table status",
        variant: "destructive"
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Table Management</h2>
          <p className="text-gray-600">Manage restaurant tables and generate QR codes</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Table
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Table</DialogTitle>
              <DialogDescription>Add a new table to your restaurant</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="branch">Branch</Label>
                <Select 
                  value={newTable.branchId} 
                  onValueChange={(value) => setNewTable(prev => ({ ...prev, branchId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map(branch => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="number">Table Number</Label>
                <Input
                  id="number"
                  type="number"
                  value={newTable.number}
                  onChange={(e) => setNewTable(prev => ({ ...prev, number: e.target.value }))}
                  placeholder="Enter table number"
                />
              </div>
              <div>
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={newTable.capacity}
                  onChange={(e) => setNewTable(prev => ({ ...prev, capacity: e.target.value }))}
                  placeholder="Enter seating capacity"
                />
              </div>
              <Button onClick={handleCreateTable} className="w-full">
                Create Table
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Branch Selector */}
      <div className="flex items-center space-x-4">
        <Label htmlFor="branch-select">Branch:</Label>
        <Select value={selectedBranch} onValueChange={setSelectedBranch}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select branch" />
          </SelectTrigger>
          <SelectContent>
            {branches.map(branch => (
              <SelectItem key={branch.id} value={branch.id}>
                {branch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tables Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tables</CardTitle>
          <CardDescription>
            View and manage tables for {branches.find(b => b.id === selectedBranch)?.name}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading tables...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Table #</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Active Orders</TableHead>
                  <TableHead>QR Code</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tables.map(table => (
                  <TableRow key={table.id}>
                    <TableCell className="font-medium">{table.number}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {table.capacity}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={table.isActive ? "default" : "secondary"}>
                        {table.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {table._count.orders > 0 ? (
                        <Badge variant="outline">
                          <Clock className="h-3 w-3 mr-1" />
                          {table._count.orders}
                        </Badge>
                      ) : (
                        <span className="text-gray-500">None</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <img 
                          src={table.qrCode} 
                          alt={`QR Code for Table ${table.number}`}
                          className="w-8 h-8 border rounded"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadQR(table.qrCode, table.number)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRegenerateQR(table.id)}
                        >
                          <QrCode className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleTableStatus(table.id, table.isActive)}
                        >
                          {table.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          
          {tables.length === 0 && !isLoading && (
            <div className="text-center py-8">
              <p className="text-gray-500">No tables found for this branch.</p>
              <Button 
                className="mt-4" 
                onClick={() => setIsCreateDialogOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Table
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}