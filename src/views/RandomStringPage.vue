<script setup lang="ts">
import { ref, computed } from 'vue'
import { Copy, Check, Trash2, RefreshCw, ChevronDown } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  generateCustom,
  generateBase64,
  generateHex,
  generateUUID,
  type GenerateMode,
  type CustomOptions,
} from '@/composables/use-random-string'
import { copyToClipboard } from '@/composables/use-clipboard'
import { addHistoryEntry, getHistory, clearHistory, type HistoryEntry } from '@/composables/use-history'

const activeMode = ref<GenerateMode>('custom')

// Custom mode options
const customLength = ref(32)
const includeUppercase = ref(true)
const includeLowercase = ref(true)
const includeDigits = ref(true)
const includeSpecial = ref(false)

// Base64 / Hex length
const encodedLength = ref(32)

// Batch
const batchCount = ref(1)

// Results
const results = ref<string[]>([])

// History
const history = ref<HistoryEntry[]>(getHistory())
const historyOpen = ref(false)

// Clipboard feedback
const copiedIndex = ref<number | null>(null)

const canGenerate = computed(() => {
  if (activeMode.value === 'custom') {
    return includeUppercase.value || includeLowercase.value || includeDigits.value || includeSpecial.value
  }
  return true
})

function generate() {
  const newResults: string[] = []
  const count = batchCount.value

  for (let i = 0; i < count; i++) {
    let value: string
    switch (activeMode.value) {
      case 'custom':
        value = generateCustom({
          length: customLength.value,
          uppercase: includeUppercase.value,
          lowercase: includeLowercase.value,
          digits: includeDigits.value,
          special: includeSpecial.value,
        } as CustomOptions)
        break
      case 'base64':
        value = generateBase64(encodedLength.value)
        break
      case 'hex':
        value = generateHex(encodedLength.value)
        break
      case 'uuid':
        value = generateUUID()
        break
    }
    newResults.push(value)
  }

  results.value = newResults

  for (const value of newResults) {
    addHistoryEntry({ value, mode: activeMode.value })
  }
  history.value = getHistory()
}

async function handleCopy(text: string, index: number) {
  const success = await copyToClipboard(text)
  if (success) {
    copiedIndex.value = index
    setTimeout(() => {
      copiedIndex.value = null
    }, 2000)
  }
}

function handleClearHistory() {
  clearHistory()
  history.value = []
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('zh-TW', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

const modeLabels: Record<GenerateMode, string> = {
  custom: 'Custom',
  base64: 'Base64',
  hex: 'Hex',
  uuid: 'UUID',
}
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <div>
      <h1 class="text-2xl font-bold tracking-tight">Random String Generator</h1>
      <p class="text-muted-foreground text-sm mt-1">
        Generate cryptographically secure random strings
      </p>
    </div>

    <!-- Mode Tabs -->
    <Tabs v-model="activeMode" class="w-full">
      <TabsList class="grid w-full grid-cols-4">
        <TabsTrigger value="custom">Custom</TabsTrigger>
        <TabsTrigger value="base64">Base64</TabsTrigger>
        <TabsTrigger value="hex">Hex</TabsTrigger>
        <TabsTrigger value="uuid">UUID</TabsTrigger>
      </TabsList>

      <!-- Custom Mode Options -->
      <TabsContent value="custom">
        <Card>
          <CardContent class="pt-6 space-y-4">
            <div class="flex items-center gap-4">
              <label class="text-sm font-medium w-16 shrink-0">Length</label>
              <Input
                v-model.number="customLength"
                type="number"
                :min="1"
                :max="256"
                class="w-24 font-mono"
              />
            </div>
            <div class="flex items-center gap-4">
              <label class="text-sm font-medium w-16 shrink-0">Chars</label>
              <div class="flex flex-wrap gap-4">
                <label class="flex items-center gap-2 cursor-pointer">
                  <Checkbox v-model:checked="includeUppercase" />
                  <span class="text-sm">A-Z</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <Checkbox v-model:checked="includeLowercase" />
                  <span class="text-sm">a-z</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <Checkbox v-model:checked="includeDigits" />
                  <span class="text-sm">0-9</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <Checkbox v-model:checked="includeSpecial" />
                  <span class="text-sm">!@#$</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Base64 Options -->
      <TabsContent value="base64">
        <Card>
          <CardContent class="pt-6">
            <div class="flex items-center gap-4">
              <label class="text-sm font-medium w-16 shrink-0">Length</label>
              <Input
                v-model.number="encodedLength"
                type="number"
                :min="1"
                :max="256"
                class="w-24 font-mono"
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- Hex Options -->
      <TabsContent value="hex">
        <Card>
          <CardContent class="pt-6">
            <div class="flex items-center gap-4">
              <label class="text-sm font-medium w-16 shrink-0">Length</label>
              <Input
                v-model.number="encodedLength"
                type="number"
                :min="1"
                :max="256"
                class="w-24 font-mono"
              />
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <!-- UUID (no options) -->
      <TabsContent value="uuid">
        <Card>
          <CardContent class="pt-6">
            <p class="text-sm text-muted-foreground">
              Generates a standard UUID v4 (36 characters, fixed format)
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>

    <!-- Batch Count + Generate Button -->
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2">
        <label class="text-sm font-medium shrink-0">Count</label>
        <Input
          v-model.number="batchCount"
          type="number"
          :min="1"
          :max="50"
          class="w-20 font-mono"
        />
      </div>
      <Button
        class="flex-1 cursor-pointer"
        :disabled="!canGenerate"
        @click="generate"
      >
        <RefreshCw class="size-4 mr-2" />
        Generate
      </Button>
    </div>

    <!-- Results -->
    <Card v-if="results.length > 0">
      <CardHeader class="pb-3">
        <CardTitle class="text-base">Results</CardTitle>
      </CardHeader>
      <CardContent class="space-y-2">
        <div
          v-for="(result, index) in results"
          :key="index"
          class="flex items-center gap-2 group"
        >
          <code class="flex-1 text-sm bg-muted px-3 py-2 rounded-md font-mono break-all">
            {{ result }}
          </code>
          <Button
            variant="ghost"
            size="icon"
            class="shrink-0 cursor-pointer"
            @click="handleCopy(result, index)"
          >
            <Check v-if="copiedIndex === index" class="size-4 text-green-500" />
            <Copy v-else class="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- History -->
    <Collapsible v-model:open="historyOpen">
      <div class="flex items-center justify-between">
        <CollapsibleTrigger as-child>
          <Button variant="ghost" size="sm" class="gap-2 cursor-pointer">
            <ChevronDown
              class="size-4 transition-transform duration-200"
              :class="{ 'rotate-180': historyOpen }"
            />
            History
            <Badge variant="secondary" class="ml-1">{{ history.length }}</Badge>
          </Button>
        </CollapsibleTrigger>
        <Button
          v-if="history.length > 0"
          variant="ghost"
          size="sm"
          class="text-muted-foreground cursor-pointer"
          @click="handleClearHistory"
        >
          <Trash2 class="size-3 mr-1" />
          Clear
        </Button>
      </div>
      <CollapsibleContent>
        <Separator class="my-2" />
        <div v-if="history.length === 0" class="text-sm text-muted-foreground py-4 text-center">
          No history yet
        </div>
        <div v-else class="space-y-1 max-h-64 overflow-y-auto">
          <div
            v-for="entry in history"
            :key="entry.id"
            class="flex items-center gap-2 text-sm py-1.5 px-2 rounded hover:bg-muted/50 group"
          >
            <span class="text-muted-foreground text-xs font-mono shrink-0">
              {{ formatTime(entry.timestamp) }}
            </span>
            <Badge variant="outline" class="shrink-0 text-xs">
              {{ modeLabels[entry.mode as GenerateMode] || entry.mode }}
            </Badge>
            <code class="flex-1 font-mono text-xs truncate">
              {{ entry.value }}
            </code>
            <Button
              variant="ghost"
              size="icon"
              class="size-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              @click="handleCopy(entry.value, -1)"
            >
              <Copy class="size-3" />
            </Button>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  </div>
</template>
