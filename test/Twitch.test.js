import { describe, expect, test } from '@jest/globals'
import { env } from 'node:process'
import { EmoteFetcher, EmoteParser, Collection } from '../src/index.js'

describe('Test Twitch emotes', () => {
  test('Test failing when environment variables are not set', () => {
    const emoteFetcher = new EmoteFetcher()

    expect(() => {
      emoteFetcher.fetchTwitchEmotes()
    }).toThrow(
      new Error('Client id or client secret not provided.')
    )
  })

  test('Identify an empty channel or global Twitch response', async () => {
    const emoteFetcher = new EmoteFetcher({
      apiClient: {
        chat: {
          getChannelEmotes: async () => [],
          getGlobalEmotes: async () => [],
        },
      },
    })

    await expect(emoteFetcher.fetchTwitchEmotes(123)).rejects.toThrow('No Twitch emotes found for channel 123.')
    await expect(emoteFetcher.fetchTwitchEmotes()).rejects.toThrow('No global Twitch emotes found.')
  })

  test('Keep cached Twitch emotes when a subsequent response is empty', async () => {
    const emotes = [{ id: '1', name: 'Example', formats: ['static'] }]
    const emoteFetcher = new EmoteFetcher({
      apiClient: { chat: { getChannelEmotes: async () => emotes } },
    })

    const first = await emoteFetcher.fetchTwitchEmotes(123)
    emotes.length = 0
    const cached = await emoteFetcher.fetchTwitchEmotes(123)

    expect(cached.size).toBe(1)
    expect(cached.get('Example')).toBe(first.get('Example'))
  })

  if (env.TWITCH_ID === undefined || env.TWITCH_SECRET === undefined ||
      env.TWITCH_ID === '' || env.TWITCH_SECRET === '') {
    test.todo('Notice: Twitch client id/secret missing, not testing fetching and parsing.')
  } else {
    describe('Test global emotes', () => {
      const emoteFetcher = new EmoteFetcher({
        twitchAppID: env.TWITCH_ID,
        twitchAppSecret: env.TWITCH_SECRET,
      })
      const emoteParser = new EmoteParser(emoteFetcher, {
        type: 'markdown',
        match: /:(.+?):/g,
      })

      test('Execute fetchTwitchEmotes without any parameters', async () => {
        expect(await emoteFetcher.fetchTwitchEmotes()).toBeInstanceOf(Collection)
      })

      test('Get emote (Kappa)', () => {
        const emote = emoteFetcher.emotes.get('Kappa')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/25/default/dark/3.0')
      })

      test('Parse string with emote (CoolCat)', () => {
        const text = emoteParser.parse('This is a test string with :CoolCat: in it.')
        expect(text).toBe('This is a test string with ![CoolCat](https://static-cdn.jtvnw.net/emoticons/v2/58127/default/dark/1.0 "CoolCat") in it.')
      })
    })

    describe('Test "classic" emoticons', () => {
      const emoteFetcher = new EmoteFetcher({
        twitchAppID: env.TWITCH_ID,
        twitchAppSecret: env.TWITCH_SECRET,
      })
      const emoteParser = new EmoteParser(emoteFetcher, {
        type: 'markdown',
      })

      test('Get ":)" emote', async () => {
        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get(':)')
        expect(emote.toLink({ size: 1 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/1/default/dark/2.0')
      })

      test('Parse string with ":)", ":D", ">(", ":|", ":/", "O_o"', () => {
        const text = emoteParser.parse('Various "classic" emoticons: :) :D >( :| :/ O_o')
        expect(text).toBe('Various "classic" emoticons: ![:)](https://static-cdn.jtvnw.net/emoticons/v2/1/default/dark/1.0 ":)") ![:D](https://static-cdn.jtvnw.net/emoticons/v2/3/default/dark/1.0 ":D") ![>(](https://static-cdn.jtvnw.net/emoticons/v2/4/default/dark/1.0 ">(") ![:|](https://static-cdn.jtvnw.net/emoticons/v2/5/default/dark/1.0 ":|") ![:/](https://static-cdn.jtvnw.net/emoticons/v2/10/default/dark/1.0 ":/") ![O_o](https://static-cdn.jtvnw.net/emoticons/v2/6/default/dark/1.0 "O_o")')
      })
    })

    describe('Test user emotes', () => {
      const emoteFetcher = new EmoteFetcher({
        twitchAppID: env.TWITCH_ID,
        twitchAppSecret: env.TWITCH_SECRET,
      })
      const emoteParser = new EmoteParser(emoteFetcher, {
        type: 'markdown',
        match: /:(.+?):/g,
      })

      test('Execute fetchTwitchEmotes with user ID', async () => {
        expect(await emoteFetcher.fetchTwitchEmotes(56648155)).toBeInstanceOf(Collection)
      })

      test('Get emote (tppD)', () => {
        const emote = emoteFetcher.emotes.get('tppD')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/307609315/default/dark/3.0')
      })

      test('Parse string with emote (tppD)', () => {
        const text = emoteParser.parse('This is a test string with :tppD: in it.')
        expect(text).toBe('This is a test string with ![tppD](https://static-cdn.jtvnw.net/emoticons/v2/307609315/default/dark/1.0 "tppD") in it.')
      })
    })

    describe('Override static preference', () => {
      const emoteFetcher = new EmoteFetcher({
        twitchAppID: env.TWITCH_ID,
        twitchAppSecret: env.TWITCH_SECRET,
      })
      const emoteParser = new EmoteParser(emoteFetcher, {
        type: 'markdown',
        match: /:(.+?):/g,
      })

      test('Default behavior does not force static', async () => {
        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get('DinoDance')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dcd06b30a5c24f6eb871e8f5edbd44f7/default/dark/3.0')
      })

      test('Static not forced in EmoteFetcher', async () => {
        const staticEmoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
          forceStatic: false,
        })
        await staticEmoteFetcher.fetchTwitchEmotes()
        const emote = staticEmoteFetcher.emotes.get('DinoDance')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dcd06b30a5c24f6eb871e8f5edbd44f7/default/dark/3.0')
      })

      test('Static forced in EmoteFetcher', async () => {
        const staticEmoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
          forceStatic: true,
        })
        await staticEmoteFetcher.fetchTwitchEmotes()
        const emote = staticEmoteFetcher.emotes.get('DinoDance')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dcd06b30a5c24f6eb871e8f5edbd44f7/static/dark/3.0')
      })

      test('Override static in .toLink()', async () => {
        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get('DinoDance')
        expect(emote.toLink({ size: 2, forceStatic: true })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dcd06b30a5c24f6eb871e8f5edbd44f7/static/dark/3.0')
      })

      test('Override static in .parse()', () => {
        const text = emoteParser.parse('This is a test string with :DinoDance: in it.', { forceStatic: true })
        expect(text).toBe('This is a test string with ![DinoDance](https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_dcd06b30a5c24f6eb871e8f5edbd44f7/static/dark/1.0 "DinoDance") in it.')
      })
    })

    describe('Set theme mode preference', () => {
      test('Default theme mode should be dark', () => {
        const emoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
        })
        expect(emoteFetcher.twitchThemeMode).toBe('dark')
      })

      test('Dark theme mode option in EmoteFetcher', async () => {
        const emoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
          twitchThemeMode: 'dark',
        })
        expect(emoteFetcher.twitchThemeMode).toBe('dark')

        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get('Kappa')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/25/default/dark/3.0')
      })

      test('Light theme mode option in EmoteFetcher', async () => {
        const emoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
          twitchThemeMode: 'light',
        })
        expect(emoteFetcher.twitchThemeMode).toBe('light')

        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get('Kappa')
        expect(emote.toLink({ size: 2 })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/25/default/light/3.0')
      })

      test('Override theme mode in .toLink()', async () => {
        const emoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
          twitchThemeMode: 'light',
        })
        // Make sure it is light at first
        expect(emoteFetcher.twitchThemeMode).toBe('light')

        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get('Kappa')
        // And now override to dark
        expect(emote.toLink({ size: 2, themeMode: 'dark' })).toBe('https://static-cdn.jtvnw.net/emoticons/v2/25/default/dark/3.0')
      })

      test('Parse string with light theme mode emote', async () => {
        const emoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
          twitchThemeMode: 'light',
        })
        const emoteParser = new EmoteParser(emoteFetcher, {
          type: 'markdown',
          match: /:(.+?):/g,
        })

        await emoteFetcher.fetchTwitchEmotes()
        const text = emoteParser.parse('This is a test string with :CoolCat: in it.')
        expect(text).toBe('This is a test string with ![CoolCat](https://static-cdn.jtvnw.net/emoticons/v2/58127/default/light/1.0 "CoolCat") in it.')
      })

      test('Override theme mode in .parse()', async () => {
        const emoteFetcher = new EmoteFetcher({
          twitchAppID: env.TWITCH_ID,
          twitchAppSecret: env.TWITCH_SECRET,
        })
        const emoteParser = new EmoteParser(emoteFetcher, {
          type: 'markdown',
          match: /:(.+?):/g,
        })

        await emoteFetcher.fetchTwitchEmotes()
        const text = emoteParser.parse('This is a test string with :CoolCat: in it.', { themeMode: 'light' })
        expect(text).toBe('This is a test string with ![CoolCat](https://static-cdn.jtvnw.net/emoticons/v2/58127/default/light/1.0 "CoolCat") in it.')
      })
    })

    describe('Check emote flags', () => {
      const emoteFetcher = new EmoteFetcher({
        twitchAppID: env.TWITCH_ID,
        twitchAppSecret: env.TWITCH_SECRET,
      })

      test('Kappa: not animated', async () => {
        await emoteFetcher.fetchTwitchEmotes()
        const emote = emoteFetcher.emotes.get('Kappa')
        expect(emote.animated).toBe(false)
      })

      test('DinoDance: animated', () => {
        const emote = emoteFetcher.emotes.get('DinoDance')
        expect(emote.animated).toBe(true)
      })
    })
  }
})
