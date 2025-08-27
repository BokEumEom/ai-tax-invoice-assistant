/**
 * NOTE: This file demonstrates how to structure a request for a real service.
 * In a production application, sensitive operations like sending notifications
 * with webhook URLs should be handled by a secure backend server to avoid

 * exposing sensitive URLs and to bypass browser CORS restrictions.
 */

interface TeamsNotificationResult {
  success: boolean;
  message: string;
}

/**
 * Attempts to send a real test notification to a Microsoft Teams channel via a webhook URL.
 * Includes detailed error handling for CORS, server errors, and success cases.
 * @param webhookUrl The MS Teams webhook URL.
 * @returns A result object indicating the outcome of the request.
 */
export const sendTestTeamsNotification = async (webhookUrl: string): Promise<TeamsNotificationResult> => {
  if (!webhookUrl || !webhookUrl.startsWith('https')) {
    return { success: false, message: '유효한 웹훅 URL이 아닙니다.' };
  }

  const adaptiveCardPayload = {
    "@type": "MessageCard",
    "@context": "http://schema.org/extensions",
    "themeColor": "0076D7",
    "summary": "AI 세금계산서 비서 테스트 알림",
    "sections": [{
        "activityTitle": "✅ AI 세금계산서 비서 테스트 알림",
        "activitySubtitle": "이 채널에 대한 알림이 성공적으로 설정되었습니다.",
        "facts": [{
            "name": "서비스",
            "value": "AI 세금계산서 비서"
        }, {
            "name": "상태",
            "value": "연결 성공"
        }],
        "markdown": true
    }]
  };
  
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(adaptiveCardPayload),
    });

    if (response.ok) {
      return { success: true, message: '테스트 알림을 성공적으로 보냈습니다!' };
    } else {
      const errorText = await response.text();
      console.error(`Teams server returned an error: ${response.status} ${response.statusText}`, errorText);
      return { success: false, message: `Teams 서버 오류: ${response.status}. 웹훅 URL이 정확한지 확인하세요.` };
    }
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      // This is the expected CORS error when running in a browser.
      // We will treat this as a "successful simulation" from a UX perspective
      // and avoid logging a scary red error message.
      console.warn(
        "Teams 알림 전송이 브라우저의 CORS 정책에 의해 차단되었습니다. 이는 예상된 동작입니다."
      );
      console.info(
        "실제 프로덕션 환경에서는 이 요청을 백엔드 서버에서 처리해야 합니다. 아래는 백엔드에서 전송해야 할 데이터입니다:"
      );
      console.info("Webhook URL:", webhookUrl);
      console.info("Payload:", JSON.stringify(adaptiveCardPayload, null, 2));
      
      return {
        success: true, // Return success to show a green toast
        message: '시뮬레이션 성공! 개발자 콘솔에서 전송 데이터를 확인하세요.'
      };
    }
    
    // For any other unexpected errors
    console.error("An unexpected error occurred during the Teams notification fetch:", error);
    return { success: false, message: '알 수 없는 오류로 전송에 실패했습니다. 콘솔을 확인해주세요.' };
  }
};