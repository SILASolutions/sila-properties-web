import { describe, expect, it } from 'vitest'

import { EnvError, getCoreEnv, getGoogleSignInConfig, getSmtpConfig, getStorageConfig } from './env'

const SECRET = 'do-not-leak-7f3a9c'

const s3 = {
  S3_ENDPOINT: 'https://example-ref.supabase.co/storage/v1/s3',
  S3_REGION: 'ap-south-1',
  S3_ACCESS_KEY_ID: 'key-id',
  S3_SECRET_ACCESS_KEY: SECRET,
  S3_MEDIA_BUCKET: 'sila-media',
  S3_PRIVATE_BUCKET: 'sila-private',
}

const smtp = {
  SMTP_HOST: 'smtp.gmail.com',
  SMTP_PORT: '465',
  SMTP_USER: 'website@example.com',
  SMTP_PASS: SECRET,
  EMAIL_FROM: 'website@example.com',
  EMAIL_FROM_NAME: 'Website',
}

const thrownMessage = (fn: () => unknown): string => {
  try {
    fn()
  } catch (error) {
    return String(error)
  }
  throw new Error('expected the function to throw')
}

describe('getCoreEnv', () => {
  it('returns the database URL and the Payload secret', () => {
    expect(getCoreEnv({ DATABASE_URL: 'postgres://db', PAYLOAD_SECRET: 's' })).toEqual({
      databaseURL: 'postgres://db',
      payloadSecret: 's',
    })
  })

  it('names every missing variable', () => {
    expect(() => getCoreEnv({})).toThrow(EnvError)
    expect(() => getCoreEnv({})).toThrow(/DATABASE_URL, PAYLOAD_SECRET/)
  })
})

describe('getStorageConfig', () => {
  it('returns null when no S3 variable is set, so uploads stay on local disk', () => {
    expect(getStorageConfig({})).toBeNull()
  })

  it('returns the Supabase Storage settings when all are set', () => {
    expect(getStorageConfig(s3)).toEqual({
      provider: 's3',
      endpoint: s3.S3_ENDPOINT,
      region: 'ap-south-1',
      accessKeyId: 'key-id',
      secretAccessKey: SECRET,
      mediaBucket: 'sila-media',
      privateBucket: 'sila-private',
      mediaPublicURL: null,
    })
  })

  it("reads the media bucket's public address, without a trailing slash", () => {
    const url = 'https://example-ref.supabase.co/storage/v1/object/public/sila-media'
    expect(getStorageConfig({ ...s3, S3_MEDIA_PUBLIC_URL: `${url}/` })?.mediaPublicURL).toBe(url)
  })

  it('rejects a public address that is not https', () => {
    expect(() =>
      getStorageConfig({ ...s3, S3_MEDIA_PUBLIC_URL: 'http://example.com/media' }),
    ).toThrow(/S3_MEDIA_PUBLIC_URL/)
  })

  it('rejects a partial setup and names the missing variables', () => {
    const message = thrownMessage(() => getStorageConfig({ S3_ENDPOINT: s3.S3_ENDPOINT }))
    expect(message).toMatch(/Set all S3 variables or none/)
    expect(message).toMatch(/S3_REGION/)
    expect(message).toMatch(/S3_PRIVATE_BUCKET/)
  })

  it('rejects an endpoint that is not a URL', () => {
    expect(() => getStorageConfig({ ...s3, S3_ENDPOINT: 'not a url' })).toThrow(/S3_ENDPOINT/)
  })

  it('never puts a value in the error message', () => {
    const message = thrownMessage(() => getStorageConfig({ ...s3, S3_ENDPOINT: 'not a url' }))
    expect(message).not.toContain(SECRET)
  })
})

describe('getStorageConfig with Azure Blob Storage', () => {
  const connection = `DefaultEndpointsProtocol=https;AccountName=silap;AccountKey=${SECRET};EndpointSuffix=core.windows.net`
  const azure = {
    AZURE_STORAGE_CONNECTION_STRING: connection,
    AZURE_STORAGE_ACCOUNT_URL: 'https://silap.blob.core.windows.net/',
    AZURE_MEDIA_CONTAINER: 'media',
    AZURE_PRIVATE_CONTAINER: 'private',
  }

  it('returns the Azure settings when all are set', () => {
    expect(getStorageConfig(azure)).toEqual({
      provider: 'azure',
      connectionString: connection,
      accountURL: 'https://silap.blob.core.windows.net',
      mediaContainer: 'media',
      privateContainer: 'private',
      mediaPublicURL: null,
    })
  })

  it("reads the media container's public address", () => {
    const url = 'https://silap.blob.core.windows.net/media'
    expect(getStorageConfig({ ...azure, AZURE_MEDIA_PUBLIC_URL: url })?.mediaPublicURL).toBe(url)
  })

  it("accepts Azurite's connection string for local Docker", () => {
    const local = {
      ...azure,
      AZURE_STORAGE_CONNECTION_STRING: 'UseDevelopmentStorage=true',
      AZURE_STORAGE_ACCOUNT_URL: 'http://127.0.0.1:10000/devstoreaccount1',
    }
    expect(getStorageConfig(local)?.provider).toBe('azure')
  })

  it('rejects a partial setup, a bad container name and both providers at once', () => {
    expect(() => getStorageConfig({ AZURE_MEDIA_CONTAINER: 'media' })).toThrow(
      /Set all AZURE_STORAGE variables or none/,
    )
    expect(() => getStorageConfig({ ...azure, AZURE_MEDIA_CONTAINER: 'Media_Files' })).toThrow(
      /AZURE_MEDIA_CONTAINER/,
    )
    expect(() => getStorageConfig({ ...azure, ...s3 })).toThrow(/not both/)
  })

  it('never puts the account key in the error message', () => {
    const message = thrownMessage(() =>
      getStorageConfig({ ...azure, AZURE_STORAGE_ACCOUNT_URL: 'not a url' }),
    )
    expect(message).toMatch(/AZURE_STORAGE_ACCOUNT_URL/)
    expect(message).not.toContain(SECRET)
  })
})

describe('getSmtpConfig', () => {
  it('returns null when SMTP is not configured', () => {
    expect(getSmtpConfig({})).toBeNull()
  })

  it('uses TLS on port 465', () => {
    expect(getSmtpConfig(smtp)).toMatchObject({ port: 465, secure: true })
  })

  it('uses STARTTLS on port 587', () => {
    expect(getSmtpConfig({ ...smtp, SMTP_PORT: '587' })).toMatchObject({
      port: 587,
      secure: false,
    })
  })

  it('rejects a port that is not a number, without leaking the password', () => {
    const message = thrownMessage(() => getSmtpConfig({ ...smtp, SMTP_PORT: 'abc' }))
    expect(message).toMatch(/SMTP_PORT/)
    expect(message).not.toContain(SECRET)
  })

  it('rejects a partial setup', () => {
    expect(() => getSmtpConfig({ SMTP_HOST: 'smtp.gmail.com' })).toThrow(/Set all SMTP variables/)
  })
})

describe('getGoogleSignInConfig', () => {
  const google = {
    GOOGLE_CLIENT_ID: 'client.apps.googleusercontent.com',
    GOOGLE_CLIENT_SECRET: SECRET,
    GOOGLE_WORKSPACE_DOMAIN: 'Example.co.in',
  }

  it('is off when none of its settings is set, so the admin keeps passwords only', () => {
    expect(getGoogleSignInConfig({})).toBeNull()
  })

  it('reads the client and the Workspace domain, lower-cased', () => {
    expect(getGoogleSignInConfig(google)).toEqual({
      clientId: google.GOOGLE_CLIENT_ID,
      clientSecret: SECRET,
      domain: 'example.co.in',
    })
  })

  it('rejects a partial setup or a domain that isn’t one, never echoing the secret', () => {
    expect(() => getGoogleSignInConfig({ GOOGLE_CLIENT_ID: 'x' })).toThrow(/GOOGLE_CLIENT_SECRET/)
    const message = thrownMessage(() =>
      getGoogleSignInConfig({ ...google, GOOGLE_WORKSPACE_DOMAIN: 'not a domain' }),
    )
    expect(message).toMatch(/GOOGLE_WORKSPACE_DOMAIN/)
    expect(message).not.toContain(SECRET)
  })
})
