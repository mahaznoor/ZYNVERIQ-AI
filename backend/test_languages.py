import pytest
from engine import detect

@pytest.mark.parametrize("positive,negative",[
 ("Send your password","Never send your password"),
 ("پاس ورڈ بھیجیں","پاس ورڈ نہ بھیجیں"),
 ("ओटीपी भेजें","ओटीपी मत भेजें"),
 ("أرسل رمز التحقق","لا ترسل رمز التحقق")])
def test_requests(positive,negative):
    assert detect("text",positive)
    assert not detect("text",negative)
