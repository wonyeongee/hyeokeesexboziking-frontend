"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, GripVertical, X, Users, AlertTriangle, Edit2, Trash2, Phone, ToggleLeft, ToggleRight, LayoutGrid, List, User, LogOut } from 'lucide-react'
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

type CNCMachine = {
  id: string
  name: string
  productNumber: string
  speed: number
}

type Product = {
  id: string
  position: number
  status: "pass" | "fail"
}

type ProductionRail = {
  id: string
  cncId: string
  products: Product[]
  hasAlert: boolean
  isStopped: boolean
}

type Employee = {
  id: string
  name: string
  phone: string
  email: string
  isWorking: boolean
  assignedCNC?: string
}

export function CNCDashboard() {
  const [machines, setMachines] = useState<CNCMachine[]>([
    { id: "1", name: "CNC-001", productNumber: "P-2001", speed: 100 },
    { id: "2", name: "CNC-002", productNumber: "P-2002", speed: 120 },
  ])
  const [selectedMachines, setSelectedMachines] = useState<string[]>([])
  const [isAddingMachine, setIsAddingMachine] = useState(false)
  const [newMachineForm, setNewMachineForm] = useState({ name: "", productNumber: "", speed: "" })
  const [draggedMachine, setDraggedMachine] = useState<string | null>(null)
  const [productionRails, setProductionRails] = useState<ProductionRail[]>([])

  const [draggedRailIndex, setDraggedRailIndex] = useState<number | null>(null)
  const [dragOverRailIndex, setDragOverRailIndex] = useState<number | null>(null)

  const [showEmployeePanel, setShowEmployeePanel] = useState(false)
  const [layoutMode, setLayoutMode] = useState<"grid" | "list">("grid")

  const router = useRouter()
  const [showUserProfile, setShowUserProfile] = useState(false)
  const [currentUser, setCurrentUser] = useState({
    name: "로딩 중...",
    email: ""
  })

  const [employees, setEmployees] = useState<Employee[]>([
    {
      id: "1",
      name: "김철수",
      phone: "010-1234-5678",
      email: "kim@company.com",
      isWorking: true,
      assignedCNC: "CNC-001",
    },
    {
      id: "2",
      name: "이영희",
      phone: "010-2345-6789",
      email: "lee@company.com",
      isWorking: true,
      assignedCNC: "CNC-002",
    },
    { id: "3", name: "박민수", phone: "010-3456-7890", email: "park@company.com", isWorking: false },
  ])
  const [isAddingEmployee, setIsAddingEmployee] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<string | null>(null)
  const [employeeForm, setEmployeeForm] = useState({ name: "", phone: "", email: "" })

  const [draggedEmployee, setDraggedEmployee] = useState<string | null>(null)

  const [emergencyCallRailId, setEmergencyCallRailId] = useState<string | null>(null)

  const [focusedRailId, setFocusedRailId] = useState<string | null>(null)

  // 사용자 정보 가져오기
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/user")
        const data = await response.json()
        if (data.success && data.user) {
          setCurrentUser(data.user)
        } else {
          // 인증 실패 시 로그인 페이지로
          router.push("/login")
        }
      } catch (error) {
        console.error("사용자 정보 가져오기 실패:", error)
        router.push("/login")
      }
    }
    fetchUser()
  }, [router])

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
      })
      const data = await response.json()
      if (data.success) {
        router.push("/")
      }
    } catch (error) {
      console.error("로그아웃 실패:", error)
      // 에러가 나도 랜딩페이지로 이동
      router.push("/")
    }
  }

  const handleAddMachine = () => {
    if (newMachineForm.name.trim() && newMachineForm.productNumber.trim() && newMachineForm.speed) {
      const newMachine = {
        id: Date.now().toString(),
        name: newMachineForm.name.trim(),
        productNumber: newMachineForm.productNumber.trim(),
        speed: Number.parseInt(newMachineForm.speed) || 100,
      }
      setMachines([...machines, newMachine])
      setNewMachineForm({ name: "", productNumber: "", speed: "" })
      setIsAddingMachine(false)
    }
  }

  // Remove CNC machine
  const handleRemoveMachine = (id: string) => {
    setMachines(machines.filter((m) => m.id !== id))
    setSelectedMachines(selectedMachines.filter((sid) => sid !== id))
    setProductionRails(productionRails.filter((r) => r.cncId !== id))
  }

  const handleSelectMachine = (id: string) => {
    if (selectedMachines.includes(id)) {
      setSelectedMachines(selectedMachines.filter((sid) => sid !== id))
      setProductionRails(productionRails.filter((r) => r.cncId !== id))
      setFocusedRailId(null)
    } else {
      setSelectedMachines([...selectedMachines, id])
      setProductionRails([
        ...productionRails,
        {
          id: Date.now().toString(),
          cncId: id,
          products: generateInitialProducts(),
          hasAlert: false,
          isStopped: false,
        },
      ])
    }
  }

  // Generate initial products for a rail
  const generateInitialProducts = (): Product[] => {
    return Array.from({ length: 5 }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      position: i * 20,
      status: Math.random() > 0.3 ? "pass" : "fail",
    }))
  }

  // Drag handlers
  const handleDragStart = (machineId: string) => {
    setDraggedMachine(machineId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDropToSplit = (e: React.DragEvent) => {
    e.preventDefault()
    if (draggedMachine && !selectedMachines.includes(draggedMachine)) {
      handleSelectMachine(draggedMachine)
    }
    setDraggedMachine(null)
  }

  const handleAddEmployee = () => {
    if (employeeForm.name.trim()) {
      const newEmployee: Employee = {
        id: Date.now().toString(),
        name: employeeForm.name,
        phone: employeeForm.phone,
        email: employeeForm.email,
        isWorking: false,
      }
      setEmployees([...employees, newEmployee])
      setEmployeeForm({ name: "", phone: "", email: "" })
      setIsAddingEmployee(false)
    }
  }

  const handleUpdateEmployee = () => {
    if (editingEmployee && employeeForm.name.trim()) {
      setEmployees(
        employees.map((emp) =>
          emp.id === editingEmployee
            ? { ...emp, name: employeeForm.name, phone: employeeForm.phone, email: employeeForm.email }
            : emp,
        ),
      )
      setEmployeeForm({ name: "", phone: "", email: "" })
      setEditingEmployee(null)
    }
  }

  const handleDeleteEmployee = (id: string) => {
    setEmployees(employees.filter((emp) => emp.id !== id))
  }

  const startEditingEmployee = (employee: Employee) => {
    setEditingEmployee(employee.id)
    setEmployeeForm({ name: employee.name, phone: employee.phone, email: employee.email })
    setIsAddingEmployee(false)
  }

  const toggleEmployeeWorkStatus = (employeeId: string) => {
    setEmployees(
      employees.map((emp) =>
        emp.id === employeeId
          ? { ...emp, isWorking: !emp.isWorking, assignedCNC: emp.isWorking ? undefined : emp.assignedCNC }
          : emp,
      ),
    )
  }

  const handleEmployeeDragStart = (employeeId: string) => {
    setDraggedEmployee(employeeId)
  }

  const handleDropEmployeeToCNC = (cncName: string, e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (draggedEmployee) {
      setEmployees(
        employees.map((emp) => {
          // 드래그한 작업자를 해당 CNC에 배치하고 작업중으로 변경
          if (emp.id === draggedEmployee) {
            return { ...emp, isWorking: true, assignedCNC: cncName }
          }
          // 기존에 해당 CNC에 배치되어 있던 작업자는 빠지고 비작업중으로 변경
          if (emp.assignedCNC === cncName) {
            return { ...emp, isWorking: false, assignedCNC: undefined }
          }
          return emp
        }),
      )
      setDraggedEmployee(null)
    }
  }

  const sortedEmployees = [...employees].sort((a, b) => {
    if (a.isWorking && !b.isWorking) return -1
    if (!a.isWorking && b.isWorking) return 1
    return 0
  })

  const getAssignedEmployee = (cncName: string) => {
    return employees.find((emp) => emp.isWorking && emp.assignedCNC === cncName)
  }

  const handleEmergencyCall = (railId: string) => {
    setEmergencyCallRailId(railId)
  }

  const closeEmergencyCall = () => {
    setEmergencyCallRailId(null)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setProductionRails((prevRails) => {
        const railsWithNewDefects: string[] = []

        const updatedRails = prevRails.map((rail) => {
          // Don't move products if stopped
          if (rail.isStopped) return rail

          let hasNewAlert = false
          const updatedProducts = rail.products
            .filter((product) => product.position <= 100) // 100% 넘은 제품 제거
            .map((product) => {
              const newPosition = product.position + 1
              return { ...product, position: newPosition }
            })
          
          // 제품이 끝에 도달하면 새 제품 추가
          if (updatedProducts.length < rail.products.length || updatedProducts.length === 0) {
            const newStatus = Math.random() > 0.95 ? "fail" : "pass"
            if (newStatus === "fail") {
              hasNewAlert = true
              railsWithNewDefects.push(rail.cncId)
            }
            updatedProducts.push({
              id: `${Date.now()}-${Math.random()}`,
              position: 0,
              status: newStatus,
            })
          }

          return {
            ...rail,
            products: updatedProducts,
            hasAlert: hasNewAlert || rail.hasAlert,
          }
        })

        if (railsWithNewDefects.length > 0) {
          setSelectedMachines((prevSelected) => {
            const defectiveMachines = prevSelected.filter((id) => railsWithNewDefects.includes(id))
            const normalMachines = prevSelected.filter((id) => !railsWithNewDefects.includes(id))
            return [...defectiveMachines, ...normalMachines]
          })
        }

        return updatedRails
      })
    }, 50)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const defectiveMachines = productionRails.filter((rail) => rail.hasAlert).map((rail) => rail.cncId)

    if (defectiveMachines.length > 0) {
      setSelectedMachines((prevSelected) => {
        const withDefects = prevSelected.filter((id) => defectiveMachines.includes(id))
        const withoutDefects = prevSelected.filter((id) => !defectiveMachines.includes(id))
        return [...withDefects, ...withoutDefects]
      })
    }
  }, [productionRails])

  const getGridCols = () => {
    if (layoutMode === "list") {
      return "grid-cols-1"
    }
    const count = selectedMachines.length
    if (count === 1) return "grid-cols-1"
    if (count === 2) return "grid-cols-2"
    return "grid-cols-2"
  }

  const handleRailDragStart = (index: number) => {
    setDraggedRailIndex(index)
  }

  const handleRailDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDragOverRailIndex(index)
  }

  const handleRailDrop = (targetIndex: number) => {
    if (draggedRailIndex === null) return

    const reorderedMachines = [...selectedMachines]
    const [movedMachine] = reorderedMachines.splice(draggedRailIndex, 1)
    reorderedMachines.splice(targetIndex, 0, movedMachine)

    setSelectedMachines(reorderedMachines)
    setDraggedRailIndex(null)
    setDragOverRailIndex(null)
  }

  const handleRailDragEnd = () => {
    setDraggedRailIndex(null)
    setDragOverRailIndex(null)
  }

  const sortedRails = productionRails.sort((a, b) => {
    const aIndex = selectedMachines.indexOf(a.cncId)
    const bIndex = selectedMachines.indexOf(b.cncId)
    return aIndex - bIndex
  })

  return (
    <div className="flex h-screen bg-background">
      {/* Left Sidebar */}
      <div className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-lg font-semibold text-foreground">CNC 관리</h1>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-2">
            {machines.map((machine) => (
              <div
                key={machine.id}
                draggable
                onDragStart={() => handleDragStart(machine.id)}
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/50 hover:bg-secondary cursor-move transition-colors",
                  selectedMachines.includes(machine.id) && "bg-primary/20 border-primary",
                )}
                onClick={() => handleSelectMachine(machine.id)}
              >
                <div className="flex items-center gap-2 flex-1">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground font-medium">{machine.name}</p>
                    <p className="text-xs text-muted-foreground">{machine.productNumber}</p>
                    <p className="text-xs text-muted-foreground">{machine.speed}%</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleRemoveMachine(machine.id)
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>

          {isAddingMachine ? (
            <div className="mt-4 space-y-2">
              <div>
                <Label className="text-xs">CNC 이름</Label>
                <Input
                  placeholder="CNC-003"
                  value={newMachineForm.name}
                  onChange={(e) => setNewMachineForm({ ...newMachineForm, name: e.target.value })}
                  className="bg-background"
                />
              </div>
              <div>
                <Label className="text-xs">제품 번호</Label>
                <Input
                  placeholder="P-2003"
                  value={newMachineForm.productNumber}
                  onChange={(e) => setNewMachineForm({ ...newMachineForm, productNumber: e.target.value })}
                  className="bg-background"
                />
              </div>
              <div>
                <Label className="text-xs">속도 (%)</Label>
                <Input
                  type="number"
                  placeholder="100"
                  value={newMachineForm.speed}
                  onChange={(e) => setNewMachineForm({ ...newMachineForm, speed: e.target.value })}
                  className="bg-background"
                />
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAddMachine} className="flex-1">
                  추가
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setIsAddingMachine(false)
                    setNewMachineForm({ name: "", productNumber: "", speed: "" })
                  }}
                  className="flex-1"
                >
                  취소
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="outline" className="w-full mt-4 bg-transparent" onClick={() => setIsAddingMachine(true)}>
              <Plus className="h-4 w-4 mr-2" />
              CNC 추가
            </Button>
          )}
        </ScrollArea>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col" onDragOver={handleDragOver} onDrop={handleDropToSplit}>
        <div className="p-4 border-b border-border bg-card flex justify-end gap-2 relative">
          <Button
            variant="outline"
            onClick={() => setLayoutMode(layoutMode === "grid" ? "list" : "grid")}
            className="gap-2"
            title={layoutMode === "grid" ? "리스트 보기" : "그리드 보기"}
          >
            {layoutMode === "grid" ? (
              <>
                <List className="h-4 w-4" />
                리스트 보기
              </>
            ) : (
              <>
                <LayoutGrid className="h-4 w-4" />
                그리드 보기
              </>
            )}
          </Button>
          <Button variant="outline" onClick={() => setShowEmployeePanel(!showEmployeePanel)} className="gap-2">
            <Users className="h-4 w-4" />
            관리자 목록
          </Button>
          <div className="relative">
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => setShowUserProfile(!showUserProfile)}
              className="gap-2"
            >
              <User className="h-4 w-4" />
            </Button>
            
            {showUserProfile && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-border rounded-lg shadow-lg z-50 p-4">
                <div className="space-y-3">
                  <div className="border-b border-border pb-3">
                    <p className="font-medium text-foreground">{currentUser.name}</p>
                    <p className="text-sm text-muted-foreground mt-1">{currentUser.email}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start gap-2 bg-transparent text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                    로그아웃
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex">
          {/* Main production view */}
          <div className="flex-1 overflow-hidden">
            {selectedMachines.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <p className="text-lg mb-2">CNC를 선택하거나 여기로 드래그하세요</p>
                  <p className="text-sm">좌측에서 CNC를 클릭하거나 드래그하여 모니터링을 시작하세요</p>
                </div>
              </div>
            ) : (
              <ScrollArea className="h-full">
                <div className={cn("grid gap-4 p-4", getGridCols())}>
                  {selectedMachines.map((machineId, machineIndex) => {
                    const machine = machines.find((m) => m.id === machineId)
                    const rails = sortedRails.filter((r) => r.cncId === machineId)
                    const assignedEmployee = machine ? getAssignedEmployee(machine.name) : null

                    return (
                      <div
                        key={machineId}
                        draggable
                        onDragStart={() => handleRailDragStart(machineIndex)}
                        onDragOver={(e) => {
                          handleRailDragOver(e, machineIndex)
                          if (draggedEmployee) {
                            e.preventDefault()
                          }
                        }}
                        onDrop={(e) => {
                          handleRailDrop(machineIndex)
                          if (draggedEmployee && machine) {
                            handleDropEmployeeToCNC(machine.name, e)
                          }
                        }}
                        onDragEnd={handleRailDragEnd}
                        className={cn(
                          "flex flex-col border border-border rounded-lg overflow-hidden transition-all",
                          draggedRailIndex === machineIndex ? "opacity-50" : "cursor-move",
                          dragOverRailIndex === machineIndex &&
                            draggedRailIndex !== machineIndex &&
                            "ring-2 ring-primary",
                          draggedEmployee && "ring-2 ring-blue-500",
                        )}
                      >
                        <div className="p-4 border-b border-border bg-card">
                          <div className="flex items-center gap-3">
                            <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center gap-3">
                                <h2 className="text-xl font-semibold text-foreground">{machine?.name}</h2>
                                {assignedEmployee && (
                                  <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-primary/10">
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                    <span className="text-sm text-foreground">{assignedEmployee.name}</span>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-4 mt-1">
                                <p className="text-sm text-muted-foreground">제품: {machine?.productNumber}</p>
                                <p className="text-sm text-muted-foreground">속도: {machine?.speed}%</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <ScrollArea className="flex-1 p-6 max-h-[calc(100vh-12rem)]">
                          <div className="space-y-6">
                            {rails.map((rail, railIndex) => (
                              <ProductionRail
                                key={rail.id}
                                rail={rail}
                                index={railIndex}
                                isFocused={focusedRailId === rail.id}
                                onFocus={() => setFocusedRailId(focusedRailId === rail.id ? null : rail.id)}
                                onClearAlert={() => {
                                  setProductionRails(
                                    productionRails.map((r) => (r.id === rail.id ? { ...r, hasAlert: false } : r)),
                                  )
                                }}
                                onEmergencyCall={() => handleEmergencyCall(rail.id)}
                                assignedEmployee={assignedEmployee}
                                showEmergencyCall={emergencyCallRailId === rail.id}
                                onCloseEmergencyCall={closeEmergencyCall}
                              />
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
            )}
          </div>

          {showEmployeePanel && (
            <div className="w-96 border-l border-border bg-card flex flex-col">
              <div className="p-4 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground">작업자 관리</h2>
              </div>

              <ScrollArea className="flex-1 p-4">
                <div className="space-y-2">
                  {sortedEmployees.map((employee) => (
                    <Card
                      key={employee.id}
                      className="p-4 cursor-move hover:bg-accent/50 transition-colors"
                      draggable
                      onDragStart={() => handleEmployeeDragStart(employee.id)}
                      onDragEnd={() => setDraggedEmployee(null)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-3 flex-1">
                          <div
                            className={cn(
                              "w-3 h-3 rounded-full mt-1 flex-shrink-0",
                              employee.isWorking ? "bg-green-500" : "bg-red-500",
                            )}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground">{employee.name}</p>
                            <p className="text-xs text-muted-foreground mt-1">{employee.phone}</p>
                            <p className="text-xs text-muted-foreground">{employee.email}</p>
                            {employee.isWorking && employee.assignedCNC && (
                              <p className="text-xs text-primary mt-2 font-medium">작업 중: {employee.assignedCNC}</p>
                            )}
                            {employee.isWorking && !employee.assignedCNC && (
                              <p className="text-xs text-muted-foreground mt-2 italic">CNC로 드래그하세요</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => toggleEmployeeWorkStatus(employee.id)}
                            title="작업 상태 변경"
                          >
                            {employee.isWorking ? (
                              <ToggleRight className="h-4 w-4 text-green-500" />
                            ) : (
                              <ToggleLeft className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => startEditingEmployee(employee)}
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive"
                            onClick={() => handleDeleteEmployee(employee.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </ScrollArea>

              <div className="p-4 border-t border-border space-y-3">
                {(isAddingEmployee || editingEmployee) && (
                  <div className="space-y-2 mb-3">
                    <Input
                      placeholder="이름"
                      value={employeeForm.name}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                    />
                    <Input
                      placeholder="전화번호"
                      value={employeeForm.phone}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                    />
                    <Input
                      placeholder="이메일"
                      value={employeeForm.email}
                      onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={editingEmployee ? handleUpdateEmployee : handleAddEmployee}
                        className="flex-1"
                      >
                        {editingEmployee ? "수정" : "추가"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsAddingEmployee(false)
                          setEditingEmployee(null)
                          setEmployeeForm({ name: "", phone: "", email: "" })
                        }}
                        className="flex-1"
                      >
                        취소
                      </Button>
                    </div>
                  </div>
                )}

                {!isAddingEmployee && !editingEmployee && (
                  <Button variant="outline" className="w-full bg-transparent" onClick={() => setIsAddingEmployee(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    작업자 추가
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ProductionRail({
  rail,
  index,
  isFocused,
  onFocus,
  onClearAlert,
  onEmergencyCall,
  assignedEmployee,
  showEmergencyCall,
  onCloseEmergencyCall,
}: {
  rail: ProductionRail
  index: number
  isFocused: boolean
  onFocus: () => void
  onClearAlert: () => void
  onEmergencyCall: () => void
  assignedEmployee: Employee | null | undefined
  showEmergencyCall: boolean
  onCloseEmergencyCall: () => void
}) {
  return (
    <Card
      className={cn(
        "p-6 bg-card/50 backdrop-blur cursor-pointer transition-all",
        isFocused && "ring-2 ring-primary scale-105",
        rail.hasAlert && "ring-2 ring-destructive",
        rail.isStopped && "ring-2 ring-orange-500",
      )}
      onClick={onFocus}
    >
      {rail.hasAlert && (
        <div className="mb-4 p-3 bg-destructive/10 border border-destructive rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <span className="text-sm font-medium text-destructive">불량 제품 감지!</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation()
              onClearAlert()
            }}
          >
            확인
          </Button>
        </div>
      )}

      {showEmergencyCall && (
        <div className="mb-4 p-4 bg-orange-500/10 border-2 border-orange-500 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <Phone className="h-5 w-5 text-orange-500" />
            <span className="text-sm font-medium text-orange-500">긴급 연락</span>
          </div>
          {assignedEmployee ? (
            <div className="space-y-3">
              <div className="text-sm">
                <p className="font-medium text-foreground">{assignedEmployee.name}</p>
                <p className="text-lg font-semibold text-primary mt-1">{assignedEmployee.phone}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  onClick={(e) => {
                    e.stopPropagation()
                    window.location.href = `tel:${assignedEmployee.phone}`
                  }}
                >
                  <Phone className="h-4 w-4 mr-2" />
                  통화하기
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation()
                    onCloseEmergencyCall()
                  }}
                >
                  닫기
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">
              <p>담당 작업자가 없습니다.</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2 bg-transparent"
                onClick={(e) => {
                  e.stopPropagation()
                  onCloseEmergencyCall()
                }}
              >
                닫기
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-foreground">생산 라인 #{index + 1}</h3>
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="destructive"
            onClick={(e) => {
              e.stopPropagation()
              onEmergencyCall()
            }}
            className="gap-2"
          >
            <Phone className="h-4 w-4" />
            긴급전화
          </Button>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span>양호</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-destructive" />
              <span>불량</span>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "relative bg-secondary/30 rounded-lg overflow-hidden border border-border transition-all",
          isFocused ? "h-32" : "h-24",
        )}
      >
        {/* Rail track */}
        <div className="absolute inset-0 flex items-center">
          <div className="w-full h-1 bg-border" />
        </div>

        {/* Moving products */}
        {rail.products.map((product) => (
          <div
            key={product.id}
            className="absolute top-1/2 -translate-y-1/2 transition-all duration-50 ease-linear"
            style={{ left: `${product.position}%` }}
          >
            <div
              className={cn(
                "rounded border-2 shadow-lg transition-all",
                isFocused ? "w-16 h-16" : "w-12 h-12",
                product.status === "pass" ? "bg-success/20 border-success" : "bg-destructive/20 border-destructive",
              )}
            >
              <div className="w-full h-full flex items-center justify-center">
                <div
                  className={cn(
                    "rounded-full transition-all",
                    isFocused ? "w-3 h-3" : "w-2 h-2",
                    product.status === "pass" ? "bg-success" : "bg-destructive",
                  )}
                />
              </div>
            </div>
          </div>
        ))}

        {/* Start and End markers */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">START</div>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">END</div>
      </div>
    </Card>
  )
}

