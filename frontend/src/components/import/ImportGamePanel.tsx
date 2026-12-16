import { useCallback, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { importGame, type ImportedGame } from '@/lib/api/games';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Preview {
  white: string;
  black: string;
  whiteElo: string | null;
  blackElo: string | null;
  event: string | null;
  eco: string | null;
  result: string;
  plyCount: number;
  totalMoves: number;
  moves: string[];
}

function buildPreview(pgn: string): Preview {
  const chess = new Chess();
  chess.loadPgn(pgn);
  const headers = chess.getHeaders();
  const history = chess.history();
  if (history.length === 0) throw new Error('The PGN contains no moves.');
  const result =
    headers.Result === '1-0' || headers.Result === '0-1' || headers.Result === '1/2-1/2'
      ? headers.Result
      : '*';
  return {
    white: headers.White ?? 'White',
    black: headers.Black ?? 'Black',
    whiteElo: headers.WhiteElo ?? null,
    blackElo: headers.BlackElo ?? null,
    event: headers.Event ?? null,
    eco: headers.ECO ?? null,
    result,
    plyCount: history.length,
    totalMoves: Math.ceil(history.length / 2),
    moves: history,
  };
}

interface ImportGamePanelProps {
  onImported?: (pgn: string, gameId: number) => void;
}

export function ImportGamePanel({ onImported }: ImportGamePanelProps = {}) {
  const [pgn, setPgn] = useState('');
  const [source, setSource] = useState<'paste' | 'upload'>('paste');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ImportedGame | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePgnChange = useCallback((value: string, nextSource: 'paste' | 'upload') => {
    setSubmitError(null);
    setResult(null);
    setSource(nextSource);
    if (value.trim().length === 0) {
      setPreview(null);
      setPreviewError(null);
      return;
    }
    try {
      setPreview(buildPreview(value));
      setPreviewError(null);
    } catch (err) {
      setPreview(null);
      setPreviewError(err instanceof Error ? err.message : 'Invalid PGN.');
    }
  }, []);

  const handleFile = async (file: File) => {
    const text = await file.text();
    setPgn(text);
    handlePgnChange(text, 'upload');
  };

  const handleSubmit = async () => {
    if (!preview) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await importGame(pgn, source);
      setResult(response.data);
      onImported?.(pgn, response.data.id);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Import a game</CardTitle>
          <CardDescription>Paste PGN notation or upload a .pgn file.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs defaultValue="paste">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="paste">Paste PGN</TabsTrigger>
              <TabsTrigger value="upload">Upload file</TabsTrigger>
            </TabsList>
            <TabsContent value="paste" className="mt-4">
              <Textarea
                value={pgn}
                onChange={(e) => {
                  setPgn(e.target.value);
                  handlePgnChange(e.target.value, 'paste');
                }}
                placeholder={'[White "Player A"]\n[Black "Player B"]\n\n1. e4 e5 2. Nf3 Nc6 ...'}
                className="min-h-[260px] font-mono text-sm"
                spellCheck={false}
              />
            </TabsContent>
            <TabsContent value="upload" className="mt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pgn,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFile(file);
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => fileInputRef.current?.click()}
              >
                Choose a .pgn file
              </Button>
            </TabsContent>
          </Tabs>

          {previewError && (
            <Alert variant="destructive">
              <AlertDescription>{previewError}</AlertDescription>
            </Alert>
          )}
          {submitError && (
            <Alert variant="destructive">
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <Button
            type="button"
            disabled={!preview || submitting}
            onClick={handleSubmit}
            className="w-full"
          >
            {submitting ? 'Importing…' : 'Import game'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>Validate the game before starting analysis.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!preview && (
            <p className="text-sm text-muted-foreground">
              No game loaded yet. Paste a PGN or upload a file to see a preview.
            </p>
          )}
          {preview && (
            <>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <Meta label="White" value={preview.white} />
                <Meta label="White Elo" value={preview.whiteElo ?? '—'} />
                <Meta label="Black" value={preview.black} />
                <Meta label="Black Elo" value={preview.blackElo ?? '—'} />
                <Meta label="Event" value={preview.event ?? '—'} />
                <Meta label="ECO" value={preview.eco ?? '—'} />
              </div>
              <div className="flex items-center gap-2">
                <Badge>{preview.result}</Badge>
                <Badge variant="secondary">{preview.totalMoves} moves</Badge>
                <Badge variant="outline">{preview.plyCount} plies</Badge>
              </div>
              <div className="max-h-40 overflow-y-auto rounded-md border p-3 font-mono text-xs">
                {preview.moves.map((san, i) => (
                  <span key={i}>
                    {i % 2 === 0 && (
                      <span className="text-muted-foreground">{Math.floor(i / 2) + 1}. </span>
                    )}
                    {san}
                    {i < preview.moves.length - 1 ? ' ' : ''}
                  </span>
                ))}
              </div>
            </>
          )}
          {result && (
            <Alert>
              <AlertDescription>
                Game imported successfully (ID {result.id}).
                {result.eco && (
                  <>
                    {' '}Opening: <strong>{result.eco}</strong>
                    {result.opening_name ? ` — ${result.opening_name}` : ''}.
                  </>
                )}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}



