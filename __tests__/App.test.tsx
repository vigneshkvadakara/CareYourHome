/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import App from '../App';
import { configureMock } from '../src/api/client';

jest.useFakeTimers();

function allText(renderer: ReactTestRenderer.ReactTestRenderer): string {
  return renderer.root
    .findAllByType(Text)
    .map(node => {
      const children = node.props.children;
      return Array.isArray(children) ? children.join('') : String(children ?? '');
    })
    .join(' | ');
}

test('boots past the splash to onboarding on first launch', async () => {
  configureMock({ minLatency: 0, maxLatency: 0 });
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  expect(allText(renderer)).toContain('Caring for your home & family');

  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(2000);
  });
  expect(allText(renderer)).toContain('Expert care for your home');

  await ReactTestRenderer.act(async () => {
    renderer.unmount();
  });
});
