import { useState } from 'react'
import { data, Route, Routes } from "react-router-dom"
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import DataTable from './component/DataTable'

export default function App() {

  return (
    <div className='min-h-screen p-6 bg-gray-50 '>




      <Routes>

        <Route path="/" element={< DataTable />}>

        </Route>
      </Routes>
    </div >
  )

}