/**
 * Speech-to-text transcription service.
 *
 * MVP: Returns an empty string (stub). The voice recording UX is fully built;
 * replace this function in Phase 2 with OpenAI Whisper or native STT.
 *
 * Phase 2 example (OpenAI Whisper):
 *   const formData = new FormData();
 *   formData.append('file', { uri: audioUri, name: 'audio.m4a', type: 'audio/m4a' } as any);
 *   formData.append('model', 'whisper-1');
 *   formData.append('prompt', 'Remove filler words. Clean into readable sentences.');
 *   const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
 *     method: 'POST',
 *     headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
 *     body: formData,
 *   });
 *   return (await res.json()).text as string;
 */
export async function transcribeAudio(_audioUri: string): Promise<string> {
  // Stub: returns empty string. Replace with real STT in Phase 2.
  return '';
}
