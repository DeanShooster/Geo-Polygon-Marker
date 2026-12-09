import { DictionaryProvider } from './Context/DictionaryContext'
import { Home } from './Modules/Home'
import './Style/app.scss'

function App() {
  return (
    <DictionaryProvider>
      <div className="app">
        <Home />
      </div>
    </DictionaryProvider>
  )
}

export default App
