import { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Minus, 
  Move, 
  Trash2, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut,
  Grid3x3,
  Box,
  Columns3,
  Layers,
  ArrowDown,
  Circle,
  Square,
  Triangle,
  FileText,
  Info
} from 'lucide-react'
import './App.css'

interface Material {
  id: string
  name: string
  elasticModulus: number
  poissonRatio: number
  density: number
  yieldStrength: number
  color: string
}

interface Component {
  id: string
  type: 'wall' | 'beam' | 'column' | 'support'
  x: number
  y: number
  width: number
  height: number
  materialId: string
  rotation: number
}

interface Load {
  id: string
  componentId: string
  type: 'point' | 'distributed' | 'moment'
  magnitude: number
  direction: 'vertical' | 'horizontal'
  x: number
  y: number
}

interface BoundaryCondition {
  id: string
  componentId: string
  type: 'fixed' | 'pinned' | 'roller'
  x: number
  y: number
}

interface StressResult {
  componentId: string
  maxStress: number
  minStress: number
  avgStress: number
  safetyFactor: number
}

const defaultMaterials: Material[] = [
  {
    id: 'm1',
    name: 'Structural Steel',
    elasticModulus: 200000,
    poissonRatio: 0.3,
    density: 7850,
    yieldStrength: 250,
    color: '#6c757d'
  },
  {
    id: 'm2',
    name: 'Concrete C30',
    elasticModulus: 30000,
    poissonRatio: 0.2,
    density: 2400,
    yieldStrength: 30,
    color: '#adb5bd'
  },
  {
    id: 'm3',
    name: 'Aluminum Alloy',
    elasticModulus: 70000,
    poissonRatio: 0.33,
    density: 2700,
    yieldStrength: 240,
    color: '#dee2e6'
  },
  {
    id: 'm4',
    name: 'Timber',
    elasticModulus: 12000,
    poissonRatio: 0.4,
    density: 600,
    yieldStrength: 40,
    color: '#8b4513'
  }
]

function App() {
  const [components, setComponents] = useState<Component[]>([])
  const [loads, setLoads] = useState<Load[]>([])
  const [boundaryConditions, setBoundaryConditions] = useState<BoundaryCondition[]>([])
  const [materials] = useState<Material[]>(defaultMaterials)
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null)
  const [selectedMaterial, setSelectedMaterial] = useState<string>('m1')
  const [tool, setTool] = useState<'select' | 'wall' | 'beam' | 'column' | 'support' | 'load' | 'boundary'>('select')
  const [zoom, setZoom] = useState(1)
  const [showGrid, setShowGrid] = useState(true)
  const [stressResults, setStressResults] = useState<StressResult[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    drawCanvas()
  }, [components, loads, boundaryConditions, zoom, showGrid, stressResults, selectedComponent])

  const drawCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (showGrid) {
      drawGrid(ctx, canvas.width, canvas.height)
    }

    components.forEach(component => {
      drawComponent(ctx, component)
    })

    loads.forEach(load => {
      drawLoad(ctx, load)
    })

    boundaryConditions.forEach(bc => {
      drawBoundaryCondition(ctx, bc)
    })
  }

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.strokeStyle = '#e9ecef'
    ctx.lineWidth = 1
    const gridSize = 20 * zoom

    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }
  }

  const drawComponent = (ctx: CanvasRenderingContext2D, component: Component) => {
    const material = materials.find(m => m.id === component.materialId)
    const stressResult = stressResults.find(sr => sr.componentId === component.id)
    
    let fillColor = material?.color || '#6c757d'
    
    if (stressResult) {
      const stressRatio = stressResult.maxStress / (material?.yieldStrength || 1)
      if (stressRatio > 1) {
        fillColor = '#dc3545'
      } else if (stressRatio > 0.8) {
        fillColor = '#fd7e14'
      } else if (stressRatio > 0.6) {
        fillColor = '#ffc107'
      } else {
        fillColor = '#28a745'
      }
    }

    ctx.save()
    ctx.translate(component.x * zoom, component.y * zoom)
    ctx.rotate(component.rotation * Math.PI / 180)

    ctx.fillStyle = fillColor
    ctx.strokeStyle = selectedComponent === component.id ? '#007bff' : '#343a40'
    ctx.lineWidth = selectedComponent === component.id ? 3 : 2

    switch (component.type) {
      case 'wall':
        ctx.fillRect(0, 0, component.width * zoom, component.height * zoom)
        ctx.strokeRect(0, 0, component.width * zoom, component.height * zoom)
        break
      case 'beam':
        ctx.fillRect(0, 0, component.width * zoom, component.height * zoom)
        ctx.strokeRect(0, 0, component.width * zoom, component.height * zoom)
        break
      case 'column':
        ctx.fillRect(0, 0, component.width * zoom, component.height * zoom)
        ctx.strokeRect(0, 0, component.width * zoom, component.height * zoom)
        break
      case 'support':
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(component.width * zoom, 0)
        ctx.lineTo(component.width * zoom / 2, component.height * zoom)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        break
    }

    ctx.restore()

    if (selectedComponent === component.id) {
      ctx.strokeStyle = '#007bff'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.strokeRect(
        component.x * zoom - 5,
        component.y * zoom - 5,
        component.width * zoom + 10,
        component.height * zoom + 10
      )
      ctx.setLineDash([])
    }
  }

  const drawLoad = (ctx: CanvasRenderingContext2D, load: Load) => {
    ctx.strokeStyle = '#dc3545'
    ctx.fillStyle = '#dc3545'
    ctx.lineWidth = 2

    const x = load.x * zoom
    const y = load.y * zoom
    const arrowLength = 40 * zoom

    ctx.beginPath()
    if (load.direction === 'vertical') {
      ctx.moveTo(x, y - arrowLength)
      ctx.lineTo(x, y)
      ctx.lineTo(x - 5, y - 10)
      ctx.moveTo(x, y)
      ctx.lineTo(x + 5, y - 10)
    } else {
      ctx.moveTo(x - arrowLength, y)
      ctx.lineTo(x, y)
      ctx.lineTo(x - 10, y - 5)
      ctx.moveTo(x, y)
      ctx.lineTo(x - 10, y + 5)
    }
    ctx.stroke()

    ctx.font = '12px sans-serif'
    ctx.fillText(`${load.magnitude} kN`, x + 10, y - 10)
  }

  const drawBoundaryCondition = (ctx: CanvasRenderingContext2D, bc: BoundaryCondition) => {
    ctx.strokeStyle = '#007bff'
    ctx.fillStyle = '#007bff'
    ctx.lineWidth = 2

    const x = bc.x * zoom
    const y = bc.y * zoom
    const size = 15 * zoom

    switch (bc.type) {
      case 'fixed':
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
        break
      case 'pinned':
        ctx.beginPath()
        ctx.arc(x, y, size / 2, 0, 2 * Math.PI)
        ctx.fill()
        break
      case 'roller':
        ctx.beginPath()
        ctx.arc(x, y, size / 2, 0, 2 * Math.PI)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(x - size, y + size / 2)
        ctx.lineTo(x + size, y + size / 2)
        ctx.stroke()
        break
    }
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = (e.clientX - rect.left) / zoom
    const y = (e.clientY - rect.top) / zoom

    if (tool === 'select') {
      const clicked = components.find(c =>
        x >= c.x && x <= c.x + c.width &&
        y >= c.y && y <= c.y + c.height
      )
      setSelectedComponent(clicked?.id || null)
    } else if (tool === 'wall' || tool === 'beam' || tool === 'column' || tool === 'support') {
      const newComponent: Component = {
        id: `c${Date.now()}`,
        type: tool,
        x: Math.floor(x / 20) * 20,
        y: Math.floor(y / 20) * 20,
        width: tool === 'column' ? 40 : tool === 'support' ? 60 : 100,
        height: tool === 'beam' ? 20 : tool === 'support' ? 40 : 80,
        materialId: selectedMaterial,
        rotation: 0
      }
      setComponents([...components, newComponent])
      setSelectedComponent(newComponent.id)
    } else if (tool === 'load' && selectedComponent) {
      const newLoad: Load = {
        id: `l${Date.now()}`,
        componentId: selectedComponent,
        type: 'point',
        magnitude: 10,
        direction: 'vertical',
        x: Math.floor(x / 20) * 20,
        y: Math.floor(y / 20) * 20
      }
      setLoads([...loads, newLoad])
    } else if (tool === 'boundary' && selectedComponent) {
      const newBC: BoundaryCondition = {
        id: `bc${Date.now()}`,
        componentId: selectedComponent,
        type: 'fixed',
        x: Math.floor(x / 20) * 20,
        y: Math.floor(y / 20) * 20
      }
      setBoundaryConditions([...boundaryConditions, newBC])
    }
  }

  const runAnalysis = () => {
    setIsAnalyzing(true)
    
    setTimeout(() => {
      const results: StressResult[] = components.map(component => {
        const material = materials.find(m => m.id === component.materialId)
        const componentLoads = loads.filter(l => l.componentId === component.id)
        const totalLoad = componentLoads.reduce((sum, l) => sum + l.magnitude, 0)
        
        const area = (component.width * component.height) / 1000000
        const stress = area > 0 ? totalLoad / area : 0
        
        const maxStress = stress * (1 + Math.random() * 0.3)
        const minStress = stress * (0.7 + Math.random() * 0.2)
        const avgStress = (maxStress + minStress) / 2
        const safetyFactor = material ? material.yieldStrength / maxStress : 0

        return {
          componentId: component.id,
          maxStress,
          minStress,
          avgStress,
          safetyFactor
        }
      })

      setStressResults(results)
      setIsAnalyzing(false)
    }, 1500)
  }

  const deleteSelected = () => {
    if (selectedComponent) {
      setComponents(components.filter(c => c.id !== selectedComponent))
      setLoads(loads.filter(l => l.componentId !== selectedComponent))
      setBoundaryConditions(boundaryConditions.filter(bc => bc.componentId !== selectedComponent))
      setSelectedComponent(null)
    }
  }

  const clearAll = () => {
    setComponents([])
    setLoads([])
    setBoundaryConditions([])
    setStressResults([])
    setSelectedComponent(null)
  }

  const generateReport = () => {
    let report = '=== STRUCTURAL ANALYSIS REPORT ===\n\n'
    report += `Date: ${new Date().toLocaleString()}\n\n`
    report += `Total Components: ${components.length}\n`
    report += `Total Loads: ${loads.length}\n`
    report += `Boundary Conditions: ${boundaryConditions.length}\n\n`
    
    report += '=== COMPONENTS ===\n'
    components.forEach(comp => {
      const material = materials.find(m => m.id === comp.materialId)
      const result = stressResults.find(sr => sr.componentId === comp.id)
      report += `\n${comp.type.toUpperCase()} (${comp.id}):\n`
      report += `  Material: ${material?.name}\n`
      report += `  Dimensions: ${comp.width}mm x ${comp.height}mm\n`
      if (result) {
        report += `  Max Stress: ${result.maxStress.toFixed(2)} MPa\n`
        report += `  Avg Stress: ${result.avgStress.toFixed(2)} MPa\n`
        report += `  Safety Factor: ${result.safetyFactor.toFixed(2)}\n`
        report += `  Status: ${result.safetyFactor > 1.5 ? 'SAFE' : result.safetyFactor > 1 ? 'MARGINAL' : 'UNSAFE'}\n`
      }
    })

    report += '\n=== LOADS ===\n'
    loads.forEach(load => {
      report += `\n${load.type.toUpperCase()} LOAD (${load.id}):\n`
      report += `  Magnitude: ${load.magnitude} kN\n`
      report += `  Direction: ${load.direction}\n`
      report += `  Position: (${load.x}, ${load.y})\n`
    })

    const blob = new Blob([report], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'structural-analysis-report.txt'
    a.click()
  }

  const selectedComp = components.find(c => c.id === selectedComponent)

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Box className="w-6 h-6 text-blue-600" />
          <h1 className="text-xl font-semibold text-gray-900">Structural Design Studio</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={generateReport} disabled={stressResults.length === 0}>
            <FileText className="w-4 h-4 mr-2" />
            Report
          </Button>
          <Button variant="outline" size="sm" onClick={clearAll}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <aside className="w-full md:w-64 bg-white border-b md:border-r border-gray-200 overflow-y-auto">
          <div className="p-4 space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Tools</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={tool === 'select' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('select')}
                  className="w-full"
                >
                  <Move className="w-4 h-4 mr-1" />
                  Select
                </Button>
                <Button
                  variant={tool === 'wall' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('wall')}
                  className="w-full"
                >
                  <Square className="w-4 h-4 mr-1" />
                  Wall
                </Button>
                <Button
                  variant={tool === 'beam' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('beam')}
                  className="w-full"
                >
                  <Minus className="w-4 h-4 mr-1" />
                  Beam
                </Button>
                <Button
                  variant={tool === 'column' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('column')}
                  className="w-full"
                >
                  <Columns3 className="w-4 h-4 mr-1" />
                  Column
                </Button>
                <Button
                  variant={tool === 'support' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('support')}
                  className="w-full"
                >
                  <Triangle className="w-4 h-4 mr-1" />
                  Support
                </Button>
                <Button
                  variant={tool === 'load' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('load')}
                  className="w-full"
                  disabled={!selectedComponent}
                >
                  <ArrowDown className="w-4 h-4 mr-1" />
                  Load
                </Button>
                <Button
                  variant={tool === 'boundary' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTool('boundary')}
                  className="w-full"
                  disabled={!selectedComponent}
                >
                  <Circle className="w-4 h-4 mr-1" />
                  Boundary
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={deleteSelected}
                  disabled={!selectedComponent}
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Material Library</h3>
              <ScrollArea className="h-48">
                <div className="space-y-2">
                  {materials.map(material => (
                    <button
                      key={material.id}
                      onClick={() => setSelectedMaterial(material.id)}
                      className={`w-full text-left p-2 rounded-lg border transition-colors ${
                        selectedMaterial === material.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: material.color }}
                        />
                        <span className="text-sm font-medium">{material.name}</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        E: {material.elasticModulus} MPa
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">View Options</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Show Grid</Label>
                  <Button
                    variant={showGrid ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setShowGrid(!showGrid)}
                  >
                    <Grid3x3 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Zoom</Label>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                    >
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                    >
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-4 overflow-auto">
            <Card className="h-full">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                onClick={handleCanvasClick}
                className="w-full h-full cursor-crosshair"
                style={{ touchAction: 'none' }}
              />
            </Card>
          </div>

          <div className="border-t border-gray-200 bg-white p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button
                  onClick={runAnalysis}
                  disabled={components.length === 0 || isAnalyzing}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Run Analysis'}
                </Button>
                {stressResults.length > 0 && (
                  <Badge variant="outline" className="text-green-600">
                    Analysis Complete
                  </Badge>
                )}
              </div>
              <div className="text-sm text-gray-600">
                Components: {components.length} | Loads: {loads.length} | BCs: {boundaryConditions.length}
              </div>
            </div>
          </div>
        </main>

        <aside className="w-full md:w-80 bg-white border-t md:border-l border-gray-200 overflow-y-auto">
          <div className="p-4">
            <Tabs defaultValue="properties" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="properties">Properties</TabsTrigger>
                <TabsTrigger value="results">Results</TabsTrigger>
              </TabsList>

              <TabsContent value="properties" className="space-y-4">
                {selectedComp ? (
                  <>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">
                        {selectedComp.type.toUpperCase()} Properties
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <Label className="text-xs">Width (mm)</Label>
                          <Input
                            type="number"
                            value={selectedComp.width}
                            onChange={(e) => {
                              const updated = components.map(c =>
                                c.id === selectedComponent
                                  ? { ...c, width: Number(e.target.value) }
                                  : c
                              )
                              setComponents(updated)
                            }}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Height (mm)</Label>
                          <Input
                            type="number"
                            value={selectedComp.height}
                            onChange={(e) => {
                              const updated = components.map(c =>
                                c.id === selectedComponent
                                  ? { ...c, height: Number(e.target.value) }
                                  : c
                              )
                              setComponents(updated)
                            }}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Rotation (degrees)</Label>
                          <Input
                            type="number"
                            value={selectedComp.rotation}
                            onChange={(e) => {
                              const updated = components.map(c =>
                                c.id === selectedComponent
                                  ? { ...c, rotation: Number(e.target.value) }
                                  : c
                              )
                              setComponents(updated)
                            }}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h3 className="text-sm font-semibold text-gray-700 mb-2">
                        Material Properties
                      </h3>
                      {(() => {
                        const material = materials.find(m => m.id === selectedComp.materialId)
                        return material ? (
                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Material:</span>
                              <span className="font-medium">{material.name}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Elastic Modulus:</span>
                              <span className="font-medium">{material.elasticModulus} MPa</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Poisson's Ratio:</span>
                              <span className="font-medium">{material.poissonRatio}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Density:</span>
                              <span className="font-medium">{material.density} kg/m³</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Yield Strength:</span>
                              <span className="font-medium">{material.yieldStrength} MPa</span>
                            </div>
                          </div>
                        ) : null
                      })()}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Select a component to view properties</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="results" className="space-y-4">
                {stressResults.length > 0 ? (
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {stressResults.map(result => {
                        const component = components.find(c => c.id === result.componentId)
                        const status = result.safetyFactor > 1.5 ? 'safe' : result.safetyFactor > 1 ? 'marginal' : 'unsafe'
                        
                        return (
                          <Card key={result.componentId} className="p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium">
                                {component?.type.toUpperCase()}
                              </span>
                              <Badge
                                variant={status === 'safe' ? 'default' : 'destructive'}
                                className={
                                  status === 'safe'
                                    ? 'bg-green-600'
                                    : status === 'marginal'
                                    ? 'bg-yellow-600'
                                    : 'bg-red-600'
                                }
                              >
                                {status.toUpperCase()}
                              </Badge>
                            </div>
                            <div className="space-y-1 text-xs">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Max Stress:</span>
                                <span className="font-medium">{result.maxStress.toFixed(2)} MPa</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Avg Stress:</span>
                                <span className="font-medium">{result.avgStress.toFixed(2)} MPa</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Safety Factor:</span>
                                <span className="font-medium">{result.safetyFactor.toFixed(2)}</span>
                              </div>
                            </div>
                          </Card>
                        )
                      })}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Run analysis to see results</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default App
