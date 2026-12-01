import { type enMessages } from "@/lib/i18n/messages/en"

type DeepString<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]>
}

export type Messages = DeepString<typeof enMessages>

type Join<A extends string, B extends string> = A extends "" ? B : `${A}.${B}`

type Leaves<T> = T extends string
  ? never
  : {
      [K in keyof T & string]: T[K] extends string ? K : Join<K, Leaves<T[K]>>
    }[keyof T & string]

export type MessageKey = Leaves<typeof enMessages>

export type Translate = (
  key: MessageKey,
  values?: Record<string, string | number>
) => string
