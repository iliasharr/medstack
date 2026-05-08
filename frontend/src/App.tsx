import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import QuestionList from './pages/QuestionList'
import QuestionDetail from './pages/QuestionDetail'
import AskQuestion from './pages/AskQuestion'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import Feed from './pages/Feed'
import ModerationDashboard from './pages/ModerationDashboard'
import TagsList from './pages/TagsList'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="feed" element={<Feed />} />
        <Route path="questions" element={<QuestionList />} />
        <Route path="questions/:id" element={<QuestionDetail />} />
        <Route path="ask" element={<AskQuestion />} />
        <Route path="tags" element={<TagsList />} />
        <Route path="moderation" element={<ModerationDashboard />} />
        <Route path="profile/:username" element={<Profile />} />
        <Route path="profile/:username/edit" element={<EditProfile />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
    </Routes>
  )
}

export default App
