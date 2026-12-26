import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { answerOffline } from '@/lib/ai/offlineEngine';
import { buildGeminiRequest, buildOpenAIRequest } from '@/lib/ai/providers';
import { MarkdownView } from './MarkdownView';

describe('AI Sound Engineering Assistant & Offline Knowledge Engine', () => {
  it('returns reasoned answers for M32 DCA, wedge feedback, and female vocal compression', () => {
    const fb = answerOffline('How do I stop feedback in stage wedges?');
    expect(fb.refusedLiveHearing).toBe(false);
    expect(fb.markdown.toLowerCase()).toContain('feedback');
    expect(fb.markdown).toContain('Why This Is Recommended');

    const fem = answerOffline('starting compressor settings for female vocal');
    expect(fem.markdown.toLowerCase()).toContain('female');
    expect(fem.markdown).toContain('Why This Is Recommended');

    const dca = answerOffline('What is a DCA on the Midas M32?');
    expect(dca.markdown).toContain('DCA');
  });

  it('refuses to pretend hearing or measuring live audio when asked "does my mix sound good"', () => {
    const res = answerOffline('Does my mix sound good right now?');
    expect(res.refusedLiveHearing).toBe(true);
    expect(res.markdown.toLowerCase()).toContain('cannot hear');
  });

  it('renders Markdown safely without executing raw HTML tags', () => {
    const { container } = render(
      <MarkdownView content={'## Vocal Setup\nUse **HPF** and `<script>alert("xss")</script>` safely.'} />,
    );
    expect(screen.getByText('Vocal Setup')).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
  });

  it('builds Gemini and OpenAI HTTP requests with exact headers and roles', () => {
    const gem = buildGeminiRequest({
      apiKey: 'AIza-test',
      model: 'gemini-2.5-flash',
      systemPrompt: 'System rules',
      messages: [
        { role: 'user', content: 'Hello' },
        { role: 'assistant', content: 'Hi there' },
      ],
    });
    expect(gem.url).toContain('gemini-2.5-flash:generateContent');
    expect(gem.headers['x-goog-api-key']).toBe('AIza-test');
    const parsedGem = JSON.parse(gem.body);
    expect(parsedGem.contents[1].role).toBe('model');

    const oai = buildOpenAIRequest({
      baseUrl: 'http://localhost:11434/v1/',
      apiKey: '',
      model: 'llama3.1',
      systemPrompt: 'System rules',
      messages: [{ role: 'user', content: 'What is HPF?' }],
    });
    expect(oai.url).toBe('http://localhost:11434/v1/chat/completions');
    expect(oai.headers.Authorization).toBeUndefined();
  });
});
