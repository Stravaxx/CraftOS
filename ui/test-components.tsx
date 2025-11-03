import React from 'react';
import { Button } from './src/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './src/components/ui/card';
import { Input } from './src/components/ui/input';
import { Label } from './src/components/ui/label';
import { Badge } from './src/components/ui/badge';
import { Alert, AlertDescription } from './src/components/ui/alert';

export function TestComponents() {
  const [count, setCount] = React.useState(0);

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-3xl font-bold">Test des Composants UI</h1>
      
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Test des Boutons</CardTitle>
          <CardDescription>Vérification du fonctionnement des boutons React TS</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button onClick={() => setCount(count + 1)}>
              Cliquer ({count})
            </Button>
            <Button variant="secondary" onClick={() => setCount(0)}>
              Reset
            </Button>
            <Button variant="destructive" size="sm">
              Supprimer
            </Button>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="test-input">Input de test</Label>
            <Input id="test-input" placeholder="Tapez quelque chose..." />
          </div>
          
          <div className="flex gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="destructive">Error</Badge>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          ✅ Les composants fonctionnent correctement ! Le compteur est à {count}.
        </AlertDescription>
      </Alert>
    </div>
  );
}