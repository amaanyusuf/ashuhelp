import { AIResponse, Ticket, Message, Profile } from '@/integrations/supabase/types'

// AI Agent Service for intelligent ticket handling
export class AIAgentService {
  private static instance: AIAgentService
  private knowledgeBase: Map<string, string[]> = new Map()
  private escalationKeywords: string[] = [
    'urgent', 'critical', 'emergency', 'broken', 'not working', 'error',
    'failed', 'crash', 'security', 'hack', 'breach', 'stolen', 'fraud',
    'billing dispute', 'refund', 'cancel', 'complaint', 'escalate'
  ]

  private constructor() {
    this.initializeKnowledgeBase()
  }

  public static getInstance(): AIAgentService {
    if (!AIAgentService.instance) {
      AIAgentService.instance = new AIAgentService()
    }
    return AIAgentService.instance
  }

  private initializeKnowledgeBase() {
    // Technical Support Knowledge
    this.knowledgeBase.set('technical', [
      'Try restarting your device',
      'Clear your browser cache and cookies',
      'Check if your internet connection is stable',
      'Update your software to the latest version',
      'Try using a different browser',
      'Check if the issue occurs in incognito/private mode'
    ])

    // Billing Support Knowledge
    this.knowledgeBase.set('billing', [
      'Check your billing statement for any discrepancies',
      'Verify your payment method is up to date',
      'Review your subscription plan details',
      'Check for any pending charges or refunds',
      'Ensure your billing address is correct'
    ])

    // Account Management Knowledge
    this.knowledgeBase.set('account', [
      'Verify your email address is correct',
      'Check your account settings',
      'Ensure your password meets security requirements',
      'Review your privacy settings',
      'Check if your account is properly verified'
    ])

    // General Support Knowledge
    this.knowledgeBase.set('general', [
      'I understand your concern. Let me help you with that.',
      'Thank you for reaching out. I\'ll assist you with this issue.',
      'I appreciate you bringing this to our attention.',
      'Let me gather some information to better assist you.',
      'I\'m here to help resolve this for you.'
    ])
  }

  public async generateResponse(
    message: string,
    ticket: Ticket,
    conversationHistory: Message[],
    userProfile: Profile
  ): Promise<AIResponse> {
    const category = ticket.category
    const priority = ticket.priority
    const isEscalationNeeded = this.checkEscalationNeeded(message, priority, conversationHistory)

    // Analyze message sentiment and urgency
    const urgency = this.analyzeUrgency(message)
    const sentiment = this.analyzeSentiment(message)

    // Generate appropriate response
    let response: string
    let confidence: number
    let suggestedActions: string[] = []

    if (isEscalationNeeded) {
      response = this.generateEscalationResponse(userProfile)
      confidence = 0.95
      suggestedActions = ['escalate_to_human', 'update_priority', 'notify_supervisor']
    } else {
      const knowledge = this.knowledgeBase.get(category) || this.knowledgeBase.get('general')!
      response = this.generateHelpfulResponse(message, knowledge, urgency, sentiment)
      confidence = this.calculateConfidence(message, category, knowledge)
      suggestedActions = this.suggestActions(category, urgency)
    }

    return {
      content: response,
      confidence,
      model: 'resolveease-ai-v1',
      suggested_actions: suggestedActions,
      escalation_needed: isEscalationNeeded
    }
  }

  private checkEscalationNeeded(
    message: string,
    priority: string,
    conversationHistory: Message[]
  ): boolean {
    const messageLower = message.toLowerCase()
    
    // Check for escalation keywords
    const hasEscalationKeywords = this.escalationKeywords.some(keyword => 
      messageLower.includes(keyword)
    )

    // Check if priority is already high/urgent/critical
    const isHighPriority = ['high', 'urgent', 'critical'].includes(priority)

    // Check conversation length (if too long, might need escalation)
    const isLongConversation = conversationHistory.length > 10

    // Check for repeated issues
    const hasRepeatedIssues = this.checkRepeatedIssues(conversationHistory)

    return hasEscalationKeywords || isHighPriority || isLongConversation || hasRepeatedIssues
  }

  private analyzeUrgency(message: string): number {
    const urgentWords = ['urgent', 'critical', 'emergency', 'asap', 'immediately', 'now']
    const messageLower = message.toLowerCase()
    
    let urgencyScore = 0
    urgentWords.forEach(word => {
      if (messageLower.includes(word)) {
        urgencyScore += 1
      }
    })

    // Check for exclamation marks
    const exclamationCount = (message.match(/!/g) || []).length
    urgencyScore += exclamationCount * 0.5

    // Check for caps
    const capsCount = (message.match(/[A-Z]/g) || []).length
    urgencyScore += capsCount * 0.1

    return Math.min(urgencyScore, 5) // Scale 0-5
  }

  private analyzeSentiment(message: string): 'positive' | 'neutral' | 'negative' {
    const positiveWords = ['thank', 'great', 'good', 'excellent', 'awesome', 'love', 'happy']
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'angry', 'frustrated', 'disappointed']
    
    const messageLower = message.toLowerCase()
    let positiveCount = 0
    let negativeCount = 0

    positiveWords.forEach(word => {
      if (messageLower.includes(word)) positiveCount++
    })

    negativeWords.forEach(word => {
      if (messageLower.includes(word)) negativeCount++
    })

    if (positiveCount > negativeCount) return 'positive'
    if (negativeCount > positiveCount) return 'negative'
    return 'neutral'
  }

  private generateEscalationResponse(userProfile: Profile): string {
    return `I understand this is an important matter that requires immediate attention. I'm escalating your ticket to our specialized support team who will be able to provide you with the best possible assistance. You should receive a response from a human agent shortly. Thank you for your patience, ${userProfile.full_name || 'there'}.`
  }

  private generateHelpfulResponse(
    message: string,
    knowledge: string[],
    urgency: number,
    sentiment: string
  ): string {
    // Select appropriate knowledge base response
    const relevantResponse = knowledge[Math.floor(Math.random() * knowledge.length)]
    
    let response = relevantResponse

    // Add urgency acknowledgment if needed
    if (urgency > 3) {
      response = `I understand this is urgent. ${response} I'm working to resolve this as quickly as possible.`
    }

    // Add sentiment-appropriate tone
    if (sentiment === 'negative') {
      response = `I apologize for the inconvenience you're experiencing. ${response} I'm here to help resolve this issue for you.`
    } else if (sentiment === 'positive') {
      response = `Thank you for your patience. ${response} I'm glad I can help!`
    }

    return response
  }

  private calculateConfidence(
    message: string,
    category: string,
    knowledge: string[]
  ): number {
    // Base confidence on knowledge base coverage
    let confidence = 0.7

    // Increase confidence if we have specific knowledge for the category
    if (this.knowledgeBase.has(category)) {
      confidence += 0.2
    }

    // Decrease confidence for complex or unclear messages
    if (message.length > 200) {
      confidence -= 0.1
    }

    // Increase confidence for clear, specific questions
    if (message.includes('?')) {
      confidence += 0.1
    }

    return Math.max(0.3, Math.min(0.95, confidence))
  }

  private suggestActions(category: string, urgency: number): string[] {
    const actions: string[] = []

    if (urgency > 3) {
      actions.push('prioritize_response')
    }

    switch (category) {
      case 'technical':
        actions.push('request_system_info', 'suggest_troubleshooting')
        break
      case 'billing':
        actions.push('review_billing_history', 'check_payment_method')
        break
      case 'account':
        actions.push('verify_account_details', 'check_security_settings')
        break
      default:
        actions.push('gather_more_info')
    }

    return actions
  }

  private checkRepeatedIssues(conversationHistory: Message[]): boolean {
    // Check if similar issues have been discussed multiple times
    const recentMessages = conversationHistory.slice(-5)
    const issueKeywords = recentMessages.map(msg => 
      msg.content.toLowerCase().split(' ').slice(0, 3).join(' ')
    )
    
    const uniqueIssues = new Set(issueKeywords)
    return uniqueIssues.size < issueKeywords.length * 0.6 // If 60% or more are similar
  }

  public async autoAssignTicket(ticket: Ticket): Promise<string | null> {
    // AI logic for ticket assignment based on category and priority
    const { supabase } = await import('@/integrations/supabase/client')
    
    try {
      const { data: agents } = await supabase
        .from('profiles')
        .select('id, department_id, current_tickets, max_tickets, is_available')
        .eq('role', 'agent')
        .eq('is_available', true)
        .lt('current_tickets', supabase.raw('max_tickets'))

      if (!agents || agents.length === 0) {
        return null
      }

      // Find best matching agent based on department and workload
      const bestAgent = agents.reduce((best, agent) => {
        const score = this.calculateAgentScore(agent, ticket)
        return score > best.score ? { agent, score } : best
      }, { agent: agents[0], score: 0 })

      return bestAgent.agent.id
    } catch (error) {
      console.error('Error auto-assigning ticket:', error)
      return null
    }
  }

  private calculateAgentScore(agent: any, ticket: Ticket): number {
    let score = 0

    // Department match bonus
    if (agent.department_id === ticket.department_id) {
      score += 10
    }

    // Lower workload bonus
    const workloadRatio = agent.current_tickets / agent.max_tickets
    score += (1 - workloadRatio) * 5

    return score
  }

  public async generateTicketSummary(ticket: Ticket, messages: Message[]): Promise<string> {
    const keyPoints = messages
      .filter(msg => !msg.is_ai_generated)
      .map(msg => msg.content)
      .join(' ')
      .substring(0, 500)

    return `Ticket Summary: ${ticket.title} - ${keyPoints}...`
  }

  public async suggestTags(ticket: Ticket, messages: Message[]): Promise<string[]> {
    const content = `${ticket.title} ${ticket.description} ${messages.map(m => m.content).join(' ')}`
    const contentLower = content.toLowerCase()
    
    const tags: string[] = []
    
    // Technical tags
    if (contentLower.includes('error') || contentLower.includes('bug')) tags.push('bug')
    if (contentLower.includes('slow') || contentLower.includes('performance')) tags.push('performance')
    if (contentLower.includes('login') || contentLower.includes('auth')) tags.push('authentication')
    
    // Priority tags
    if (contentLower.includes('urgent') || contentLower.includes('critical')) tags.push('urgent')
    if (contentLower.includes('billing') || contentLower.includes('payment')) tags.push('billing')
    
    // Feature tags
    if (contentLower.includes('feature') || contentLower.includes('request')) tags.push('feature-request')
    if (contentLower.includes('mobile') || contentLower.includes('app')) tags.push('mobile')
    
    return tags.slice(0, 5) // Limit to 5 tags
  }
}

export const aiAgent = AIAgentService.getInstance()
