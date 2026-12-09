import axios from 'axios'
import { getDictionary } from '../Context/DictionaryContext'

type ErrorBody = { message?: string }

export function handleErrorMsg(error: unknown, fallback = getDictionary('Error.General.UnknownError')) {
  if (axios.isAxiosError<ErrorBody>(error)) {
    if (error.response?.data?.message) {
      return error.response.data.message
    }

    if (!error.response) {
      return getDictionary('Error.General.Unreachable')
    }
  }

  return fallback
}
