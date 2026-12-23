import os
import json
from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def analyze_bug(title, description, stack_trace=None):

    prompt = f"""
    Analyze this software bug carefully.

    Title: {title}
    Description: {description}
    Stack Trace: {stack_trace}

    Return only valid JSON with these fields:

    {{
        "category": "Bug category",
        "severity": "low/medium/high/critical",
        "priority": "P1/P2/P3/P4",
        "fix_suggestions": [
            "suggestion 1",
            "suggestion 2"
        ],
        "suggested_team": "Backend/Frontend/Database/DevOps",
        "suggested_role": "Recommended developer role"
    }}

    Rules:
    - Do not guess missing technical details.
    - Choose the team based on available evidence.
    - If insufficient information, return "Unknown".
    - P1 means highest priority and P4 means lowest priority.
    - Return valid JSON only.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return json.loads(response.text)

def analyze_root_cause(title, description, stack_trace=None):
    
    prompt = f"""
    Analyze the following software bug and identify its
    most likely root cause.

    Title: {title}
    Description: {description}
    Stack Trace: {stack_trace}

    Return only valid JSON with these fields:

    {{
        "root_cause": "Most likely root cause",
        "reasoning": "Why this root cause is suspected",
        "confidence": "Low/Medium/High"
    }}

    Rules:
    - Base analysis only on the provided information.
    - Do not invent missing technical details.
    - If information is insufficient, clearly mention it.
    - Return valid JSON only.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    return json.loads(response.text)

def generate_fix_patch(title, description, stack_trace=None, root_cause=None):

    prompt = f"""
    Generate a suggested code fix for this software bug.

    Title: {title}
    Description: {description}
    Stack Trace: {stack_trace}
    Root Cause: {root_cause}

    Return only valid JSON with these fields:

    {{
        "fix_explanation": "Explain the proposed fix",
        "patch": "Suggested code changes"
    }}

    Rules:
    - Generate a practical and relevant code fix.
    - Do not invent file names or existing code.
    - If information is insufficient, clearly mention it.
    - Clearly label the patch as a suggestion, not a verified fix.
    - Return valid JSON only.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    print("Gemini Raw Response:", response.text)

    return json.loads(response.text)

