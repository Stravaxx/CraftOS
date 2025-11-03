# Script pour corriger les imports avec des versions dans les composants UI
$uiPath = "src\components\ui"

# Patterns à corriger
$patterns = @{
    '@radix-ui/react-accordion@[\d\.]+' = '@radix-ui/react-accordion'
    '@radix-ui/react-alert-dialog@[\d\.]+' = '@radix-ui/react-alert-dialog'
    '@radix-ui/react-aspect-ratio@[\d\.]+' = '@radix-ui/react-aspect-ratio'
    '@radix-ui/react-avatar@[\d\.]+' = '@radix-ui/react-avatar'
    '@radix-ui/react-checkbox@[\d\.]+' = '@radix-ui/react-checkbox'
    '@radix-ui/react-collapsible@[\d\.]+' = '@radix-ui/react-collapsible'
    '@radix-ui/react-context-menu@[\d\.]+' = '@radix-ui/react-context-menu'
    '@radix-ui/react-dialog@[\d\.]+' = '@radix-ui/react-dialog'
    '@radix-ui/react-dropdown-menu@[\d\.]+' = '@radix-ui/react-dropdown-menu'
    '@radix-ui/react-hover-card@[\d\.]+' = '@radix-ui/react-hover-card'
    '@radix-ui/react-label@[\d\.]+' = '@radix-ui/react-label'
    '@radix-ui/react-menubar@[\d\.]+' = '@radix-ui/react-menubar'
    '@radix-ui/react-navigation-menu@[\d\.]+' = '@radix-ui/react-navigation-menu'
    '@radix-ui/react-popover@[\d\.]+' = '@radix-ui/react-popover'
    '@radix-ui/react-progress@[\d\.]+' = '@radix-ui/react-progress'
    '@radix-ui/react-radio-group@[\d\.]+' = '@radix-ui/react-radio-group'
    '@radix-ui/react-scroll-area@[\d\.]+' = '@radix-ui/react-scroll-area'
    '@radix-ui/react-select@[\d\.]+' = '@radix-ui/react-select'
    '@radix-ui/react-separator@[\d\.]+' = '@radix-ui/react-separator'
    '@radix-ui/react-slider@[\d\.]+' = '@radix-ui/react-slider'
    '@radix-ui/react-slot@[\d\.]+' = '@radix-ui/react-slot'
    '@radix-ui/react-switch@[\d\.]+' = '@radix-ui/react-switch'
    '@radix-ui/react-tabs@[\d\.]+' = '@radix-ui/react-tabs'
    '@radix-ui/react-toggle@[\d\.]+' = '@radix-ui/react-toggle'
    '@radix-ui/react-toggle-group@[\d\.]+' = '@radix-ui/react-toggle-group'
    '@radix-ui/react-tooltip@[\d\.]+' = '@radix-ui/react-tooltip'
    'class-variance-authority@[\d\.]+' = 'class-variance-authority'
    'lucide-react@[\d\.]+' = 'lucide-react'
    'cmdk@[\d\.]+' = 'cmdk'
    'embla-carousel-react@[\d\.]+' = 'embla-carousel-react'
    'input-otp@[\d\.]+' = 'input-otp'
    'react-day-picker@[\d\.]+' = 'react-day-picker'
    'react-hook-form@[\d\.]+' = 'react-hook-form'
    'react-resizable-panels@[\d\.]+' = 'react-resizable-panels'
    'recharts@[\d\.]+' = 'recharts'
    'sonner@[\d\.]+' = 'sonner'
    'vaul@[\d\.]+' = 'vaul'
}

# Obtenir tous les fichiers .tsx dans le dossier ui
$files = Get-ChildItem -Path $uiPath -Filter "*.tsx" -Recurse

foreach ($file in $files) {
    Write-Host "Traitement de $($file.Name)..."
    $content = Get-Content $file.FullName -Raw
    $modified = $false
    
    foreach ($pattern in $patterns.Keys) {
        $replacement = $patterns[$pattern]
        if ($content -match $pattern) {
            $content = $content -replace $pattern, $replacement
            $modified = $true
            Write-Host "  - Corrigé: $pattern -> $replacement"
        }
    }
    
    if ($modified) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "  ✓ Fichier mis à jour"
    } else {
        Write-Host "  - Aucune modification nécessaire"
    }
}

Write-Host "Correction terminée!"