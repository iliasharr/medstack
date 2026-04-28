import { Link } from 'react-router-dom'
import { MessageSquare, ShieldCheck, TrendingUp, Users } from 'lucide-react'

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="text-center py-10 bg-gradient-to-br from-medical-50 to-white rounded-xl border border-medical-100">
        <h1 className="text-4xl font-extrabold text-medical-900 mb-3">
          MedStack
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          La plateforme collaborative inspirée de Stack Overflow, dédiée au domaine médical et de la santé.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            to="/questions"
            className="bg-medical-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-medical-700 transition"
          >
            Explorer les questions
          </Link>
          <Link
            to="/ask"
            className="bg-white border border-medical-600 text-medical-700 px-6 py-2.5 rounded-lg font-semibold hover:bg-medical-50 transition"
          >
            Poser une question
          </Link>
        </div>
      </section>

      <section className="grid md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <MessageSquare className="w-8 h-8 text-medical-600 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 mb-1">Questions & Réponses</h3>
          <p className="text-sm text-gray-500">Partagez des cas cliniques et échangez avec la communauté.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <ShieldCheck className="w-8 h-8 text-medical-600 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 mb-1">Professionnels Vérifiés</h3>
          <p className="text-sm text-gray-500">Validation par numéro INPE pour garantir la fiabilité.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <TrendingUp className="w-8 h-8 text-medical-600 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 mb-1">Réputation & Badges</h3>
          <p className="text-sm text-gray-500">Gagnez en crédibilité grâce aux votes de la communauté.</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <Users className="w-8 h-8 text-medical-600 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 mb-1">Communauté Médicale</h3>
          <p className="text-sm text-gray-500">Médecins, étudiants et patients réunis pour s'entraider.</p>
        </div>
      </section>
    </div>
  )
}
